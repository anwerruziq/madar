import type { MetadataRoute } from "next";
import { defaultSiteData } from "@/lib/data/defaults";
import { engineeringCategoryGroups } from "@/lib/data/serviceCatalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://madarec.com";
  const now = new Date();

  const serviceSlugs = Array.from(
    new Set([
      ...engineeringCategoryGroups.map((c) => c.slug),
      "real-estate-investment-advisory",
      ...defaultSiteData.services.map((s) => s.slug),
    ])
  );

  const serviceEntries: MetadataRoute.Sitemap = serviceSlugs.flatMap((slug) => [
    {
      url: `${siteUrl}/ar/services/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: {
        languages: {
          ar: `${siteUrl}/ar/services/${slug}`,
          en: `${siteUrl}/en/services/${slug}`,
        },
      },
    },
    {
      url: `${siteUrl}/en/services/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
      alternates: {
        languages: {
          ar: `${siteUrl}/ar/services/${slug}`,
          en: `${siteUrl}/en/services/${slug}`,
        },
      },
    },
  ]);

  return [
    {
      url: `${siteUrl}/ar`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
      alternates: {
        languages: {
          ar: `${siteUrl}/ar`,
          en: `${siteUrl}/en`,
        },
      },
    },
    {
      url: `${siteUrl}/en`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          ar: `${siteUrl}/ar`,
          en: `${siteUrl}/en`,
        },
      },
    },
    ...serviceEntries,
  ];
}
