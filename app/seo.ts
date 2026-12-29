/**
 * The public address of the site, used for canonical URLs, the sitemap and share images.
 * Set SITE_URL (for example https://example.com) on the host. Vercel's production domain is
 * picked up automatically when SITE_URL is missing.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = (
  process.env.SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")
).replace(/\/+$/, "");

if (process.env.NODE_ENV === "production" && siteUrl.startsWith("http://localhost"))
  console.warn("SITE_URL is not set. Canonical URLs, the sitemap, and share images will point to localhost.");
