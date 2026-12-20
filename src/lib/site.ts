/**
 * Wisdawn's public address. Everything that needs the site's own address (certificates, links in shared cards,
 * page previews) uses this. Set NEXT_PUBLIC_SITE_URL in Vercel to change it; no code change needed.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://wisdawn.duckdns.org").replace(/\/$/, "");
export const SITE_HOST = new URL(SITE_URL).host;

/**
 * The address to put in links other people open (shared cards, QR codes, invites, certificate checks): the public
 * address on the live site and on vercel.app, the local one while developing.
 */
export function publicOrigin() {
  if (typeof window === "undefined") return SITE_URL;
  const h = window.location.hostname;
  return h === SITE_HOST || h.endsWith(".vercel.app") ? SITE_URL : window.location.origin;
}
