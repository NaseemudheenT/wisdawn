import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** The public pages of Wisdawn. */
export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date("2026-12-25");
  return [
    { url: `${SITE_URL}/`, lastModified: updated, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/login`, lastModified: updated, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/verify`, lastModified: updated, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/help`, lastModified: updated, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified: updated, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: updated, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/safety`, lastModified: updated, changeFrequency: "yearly", priority: 0.3 },
  ];
}
