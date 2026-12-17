import type { MetadataRoute } from "next";
import { defaultSiteData } from "@/lib/data/defaults";
import { engineeringCategoryGroups } from "@/lib/data/serviceCatalog";
import { SITE_URL } from "@/lib/seo";

const LAST_MODIFIED = new Date("2026-12-06T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const serviceSlugs = Array.from(
    new Set([
      ...engineeringCategoryGroups.map((c) => c.slug),
      "real-estate-investment-advisory",
      ...defaultSiteData.services.map((s) => s.slug),
    ])
  );

  const serviceEntries: MetadataRoute.Sitemap = serviceSlugs.flatMap((slug) => [
    {
      url: `${SITE_URL}/ar/services/${slug}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
      alternates: {
        languages: {
          ar: `${SITE_URL}/ar/services/${slug}`,
          en: `${SITE_URL}/en/services/${slug}`,
          "x-default": `${SITE_URL}/ar/services/${slug}`,
        },
      },
    },
    {
      url: `${SITE_URL}/en/services/${slug}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.75,
      alternates: {
        languages: {
          ar: `${SITE_URL}/ar/services/${slug}`,
          en: `${SITE_URL}/en/services/${slug}`,
          "x-default": `${SITE_URL}/ar/services/${slug}`,
        },
      },
    },
  ]);

  return [
    {
      url: `${SITE_URL}/ar`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1,
      alternates: {
        languages: {
          ar: `${SITE_URL}/ar`,
          en: `${SITE_URL}/en`,
          "x-default": `${SITE_URL}/ar`,
        },
      },
    },
    {
      url: `${SITE_URL}/en`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: {
        languages: {
          ar: `${SITE_URL}/ar`,
          en: `${SITE_URL}/en`,
          "x-default": `${SITE_URL}/ar`,
        },
      },
    },
    {
      url: `${SITE_URL}/ar/projects`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.9,
      alternates: {
        languages: {
          ar: `${SITE_URL}/ar/projects`,
          en: `${SITE_URL}/en/projects`,
          "x-default": `${SITE_URL}/ar/projects`,
        },
      },
    },
    {
      url: `${SITE_URL}/en/projects`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.85,
      alternates: {
        languages: {
          ar: `${SITE_URL}/ar/projects`,
          en: `${SITE_URL}/en/projects`,
          "x-default": `${SITE_URL}/ar/projects`,
        },
      },
    },
    ...serviceEntries,
  ];
}
