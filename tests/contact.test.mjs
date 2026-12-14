import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createEnquiryRateLimiter, deliverEnquiry, isEnquiryHoneypotFilled, validateEnquiry } from "../lib/contact.ts";

const originalFetch = globalThis.fetch;
const originalEnv = {
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
  CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
};

function validForm(overrides = {}) {
  const values = { name: "Ada Lovelace", email: "ada@example.com", message: "A question about lunch service.", ...overrides };
  return Object.entries(values).reduce((formData, [key, value]) => {
    formData.append(key, value);
    return formData;
  }, new FormData());
}

function configureDelivery() {
  process.env.RESEND_API_KEY = "test-key";
  process.env.CONTACT_FROM_EMAIL = "cafe@example.com";
  process.env.CONTACT_TO_EMAIL = "owner@example.com";
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("enquiry validation trims fields and accepts unicode names at minimum lengths", () => {
  const result = validateEnquiry(validForm({ name: "É. ", message: "1234567890" }));

  assert.deepEqual(result, {
    ok: true,
    value: { name: "É.", email: "ada@example.com", message: "1234567890" },
  });
});

test("enquiry validation rejects missing, oversized, malformed, and header-injection fields", () => {
  assert.equal(validateEnquiry(new FormData()).ok, false);
  assert.equal(validateEnquiry(validForm({ name: "A" })).ok, false);
  assert.equal(validateEnquiry(validForm({ name: "Ada\r\nBcc: intruder@example.com" })).ok, false);
  assert.equal(validateEnquiry(validForm({ email: "not-an-email" })).ok, false);
  assert.equal(validateEnquiry(validForm({ email: "ada@example.com\r\nBcc: intruder@example.com" })).ok, false);
  assert.equal(validateEnquiry(validForm({ message: "short" })).ok, false);
  assert.equal(validateEnquiry(validForm({ message: "x".repeat(5001) })).ok, false);
  assert.equal(validateEnquiry(validForm({ name: "x".repeat(101) })).ok, false);
  assert.equal(validateEnquiry(validForm({ message: "hello\u0000world" })).ok, false);
});

test("the honeypot treats any nonempty, duplicated, or file value as a bot signal", () => {
  assert.equal(isEnquiryHoneypotFilled(validForm()), false);
  assert.equal(isEnquiryHoneypotFilled(validForm({ website: "" })), false);
  assert.equal(isEnquiryHoneypotFilled(validForm({ website: "bot-filled" })), true);

  const duplicate = validForm({ website: "" });
  duplicate.append("website", "bot-filled");
  assert.equal(isEnquiryHoneypotFilled(duplicate), true);

  const file = validForm();
  file.append("website", new Blob(["bot"]), "bot.txt");
  assert.equal(isEnquiryHoneypotFilled(file), true);
});

test("enquiry rate limiting allows a small burst then resets and stays bounded", () => {
  const isLimited = createEnquiryRateLimiter({ windowMs: 1000, maxRequests: 2, maxKeys: 2 });

  assert.equal(isLimited("192.0.2.1", 100), false);
  assert.equal(isLimited("192.0.2.1", 200), false);
  assert.equal(isLimited("192.0.2.1", 300), true);
  assert.equal(isLimited("192.0.2.1", 1100), false);

  isLimited("192.0.2.2", 1200);
  isLimited("192.0.2.3", 1300);
  assert.equal(isLimited("192.0.2.1", 1400), false);
});

test("delivery handles missing configuration, provider rejection, and network failure", async () => {
  delete process.env.RESEND_API_KEY;
  assert.equal(await deliverEnquiry({ name: "Ada", email: "ada@example.com", message: "Hello there." }), false);

  configureDelivery();
  globalThis.fetch = async () => new Response("unavailable", { status: 503 });
  assert.equal(await deliverEnquiry({ name: "Ada", email: "ada@example.com", message: "Hello there." }), false);

  globalThis.fetch = async () => { throw new Error("network down"); };
  assert.equal(await deliverEnquiry({ name: "Ada", email: "ada@example.com", message: "Hello there." }), false);
});

test("successful delivery sends validated fields and reports success", async () => {
  configureDelivery();
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return new Response("{}", { status: 200 });
  };

  const enquiry = validateEnquiry(validForm());
  assert.equal(enquiry.ok, true);
  assert.equal(await deliverEnquiry(enquiry.value), true);
  const payload = JSON.parse(request.options.body);

  assert.equal(request.url, "https://api.resend.com/emails");
  assert.deepEqual(payload.to, ["owner@example.com"]);
  assert.equal(payload.reply_to, "ada@example.com");
  assert.match(payload.text, /A question about lunch service\./);
});
