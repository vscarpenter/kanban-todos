// Site-wide SEO constants shared by the root layout, sitemap, and robots routes.

export const SITE_URL = "https://cascade.vinny.dev";

// Trailing slashes match `trailingSlash: true` in next.config.ts, so these
// are the exact URLs CloudFront serves.
export const PUBLIC_ROUTES = ["/", "/about/", "/install/", "/privacy/", "/terms/"] as const;

export const webApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Cascade",
  url: `${SITE_URL}/`,
  description:
    "A privacy-first kanban task manager that runs entirely in your browser. No accounts, no servers, and no tracking.",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript and IndexedDB",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

// Escape "<" so a value containing "</script>" can't end the script tag early.
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
