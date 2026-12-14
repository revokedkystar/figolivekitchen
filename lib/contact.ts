export type Enquiry = {
  name: string;
  email: string;
  message: string;
};

export type EnquiryValidation =
  | { ok: true; value: Enquiry }
  | { ok: false; error: string };

const EMAIL_PATTERN = /^[^\s@<>(),;:\\[\]]+@[^\s@<>(),;:\\[\]]+\.[^\s@<>(),;:\\[\]]{2,}$/;
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

const ENQUIRY_RATE_WINDOW_MS = 15 * 60 * 1000;
const ENQUIRY_RATE_MAX = 5;
const ENQUIRY_RATE_MAX_KEYS = 5000;

export function createEnquiryRateLimiter({
  windowMs = ENQUIRY_RATE_WINDOW_MS,
  maxRequests = ENQUIRY_RATE_MAX,
  maxKeys = ENQUIRY_RATE_MAX_KEYS,
}: {
  windowMs?: number;
  maxRequests?: number;
  maxKeys?: number;
} = {}) {
  const attempts = new Map<string, { count: number; expiresAt: number }>();

  return (key: string, now = Date.now()): boolean => {
    for (const [candidate, record] of attempts) {
      if (record.expiresAt <= now) attempts.delete(candidate);
    }

    const record = attempts.get(key);
    if (record && record.expiresAt > now) {
      if (record.count >= maxRequests) return true;
      record.count += 1;
      return false;
    }

    if (attempts.size >= maxKeys) {
      const oldest = attempts.keys().next().value;
      if (oldest !== undefined) attempts.delete(oldest);
    }
    attempts.set(key, { count: 1, expiresAt: now + windowMs });
    return false;
  };
}

// This process-local limiter protects single-instance deployments. Multi-instance
// deployments should use a shared rate-limit store or enforce the same limit at the edge.
export const isEnquiryRateLimited = createEnquiryRateLimiter();

export function isEnquiryHoneypotFilled(formData: FormData): boolean {
  return formData.getAll("website").some((value) => typeof value !== "string" || value.length > 0);
}

function readText(formData: FormData, key: string, maxLength: number): string | null {
  const value = formData.get(key);
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  if (normalized.length > maxLength || CONTROL_CHARS.test(normalized)) return null;
  return normalized;
}

export function validateEnquiry(formData: FormData): EnquiryValidation {
  const name = readText(formData, "name", 100);
  const email = readText(formData, "email", 254);
  const message = readText(formData, "message", 5000);

  if (name === null || email === null || message === null) {
    return { ok: false, error: "Please check the form fields and try again." };
  }
  // The name is included in the email subject, so reject line breaks here.
  if (name.length < 2 || !/[\p{L}]/u.test(name) || /[\r\n]/.test(name)) {
    return { ok: false, error: "Please enter your name." };
  }
  if (!EMAIL_PATTERN.test(email) || email.includes("\r") || email.includes("\n")) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (message.length < 10) {
    return { ok: false, error: "Please include a little more detail in your message." };
  }

  return { ok: true, value: { name, email, message } };
}

export async function deliverEnquiry(enquiry: Enquiry): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !from || !to) return false;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: enquiry.email,
        subject: `Website enquiry from ${enquiry.name}`,
        text: `Name: ${enquiry.name}\nEmail: ${enquiry.email}\n\n${enquiry.message}`,
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    return response.ok;
  } catch {
    return false;
  }
}
