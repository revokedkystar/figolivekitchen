// Absolute origin for sitemap.xml and robots.txt, which need full URLs.
// Set SITE_URL (e.g. https://example.co.uk) once the live domain is confirmed.
// On Vercel the production domain is used automatically until then.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = (
  process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/+$/, "");
