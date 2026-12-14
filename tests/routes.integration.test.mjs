import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { after, before, test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { menu, photos, posters } from "../app/content.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let serverProcess;
let baseUrl;
let output = "";

async function freePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  await new Promise((resolveClose, rejectClose) =>
    server.close((error) => error ? rejectClose(error) : resolveClose()),
  );
  return address.port;
}

before(async () => {
  const port = await freePort();
  baseUrl = `http://127.0.0.1:${port}`;
  serverProcess = spawn(
    process.execPath,
    [resolve(root, "node_modules/next/dist/bin/next"), "dev", "--hostname", "127.0.0.1", "--port", String(port)],
    {
      cwd: root,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  serverProcess.stdout.setEncoding("utf8").on("data", (chunk) => { output = `${output}${chunk}`.slice(-8000); });
  serverProcess.stderr.setEncoding("utf8").on("data", (chunk) => { output = `${output}${chunk}`.slice(-8000); });

  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    if (serverProcess.exitCode !== null) throw new Error(`Next dev exited early.\n${output}`);
    try {
      const response = await fetch(baseUrl);
      if (response.status === 200) return;
    } catch {
      // The dev server is still starting.
    }
    await delay(500);
  }
  throw new Error(`Next dev did not become ready in 90 seconds.\n${output}`);
});

after(async () => {
  if (!serverProcess || serverProcess.exitCode !== null) return;
  const exited = once(serverProcess, "exit");
  serverProcess.kill("SIGTERM");
  await Promise.race([exited, delay(5000)]);
  if (serverProcess.exitCode === null) serverProcess.kill("SIGKILL");
});

test("homepage serves motion hooks and security headers", async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-security-policy") ?? "", /default-src 'self'/);
  assert.match(html, /<h1[^>]*data-reveal="chars"/);
  assert.match(html, /data-scramble/);
  assert.match(html, /data-rise/);
  assert.match(html, /data-curtain/);
  assert.match(html, /data-parallax/);
  assert.match(html, /data-bg-scrub/);
  assert.match(html, /data-scatter/);
  assert.ok((html.match(/data-scatter-card/g) ?? []).length >= posters.length);
});

test("every referenced café photo is served as an image", async () => {
  const sources = new Set([
    photos.hero,
    photos.about,
    ...menu.map((item) => item.image),
    ...posters.map((item) => item.src),
  ].filter((source) => source !== null));

  for (const source of sources) {
    const response = await fetch(new URL(source, baseUrl));
    assert.equal(response.status, 200, `${source} should load`);
    assert.match(response.headers.get("content-type") ?? "", /^image\//, `${source} should be an image`);
    assert.ok(Number(response.headers.get("content-length")) > 10_000, `${source} should not be empty`);
  }
});

test("legal route serves all policy sections with reveal hooks", async () => {
  const response = await fetch(`${baseUrl}/legal`);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /id="privacy"/);
  assert.match(html, /id="terms"/);
  assert.match(html, /id="cookies"/);
  assert.match(html, /<h2[^>]*data-reveal/);
  assert.match(html, /Fig &amp; Olive Kitchen/);
});
