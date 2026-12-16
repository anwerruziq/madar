import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/ar", "/en", "/"],
        disallow: ["/admin", "/api/"],
      },
      {
        userAgent: ["OAI-SearchBot", "PerplexityBot", "Claude-SearchBot", "Claude-User"],
        allow: ["/ar", "/en", "/"],
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
