import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Search engines may list the public pages; private and owner pages are left out. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/", "/privacy", "/terms", "/safety", "/help", "/verify"], disallow: ["/api/", "/owner", "/admin", "/design", "/settings", "/card", "/friends", "/wistalk"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
