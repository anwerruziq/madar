import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types/cms";
import { fetchSiteData } from "@/lib/firebase/firestore";
import { defaultSiteData } from "@/lib/data/defaults";
import {
  engineeringCategoryGroups,
  investmentAdvisoryCopy,
  investmentAdvisoryItems,
} from "@/lib/data/serviceCatalog";
import { ServicePageView, type ServicePageData } from "@/components/sections/ServicePageView";
import { SITE_URL } from "@/lib/seo";

function getAllServicePages(): ServicePageData[] {
  const categoryPages: ServicePageData[] = engineeringCategoryGroups.map((cat) => ({
    slug: cat.slug,
    eyebrow: {
      ar: `الخدمات الهندسية · الفئة ${cat.code}`,
      en: `Engineering Services · Category ${cat.code}`,
    },
    title: cat.title,
    description: cat.summary,
    fullDescription: cat.fullDescription,
    imageUrl: cat.imageUrl,
    itemsHeading: {
      ar: "نطاق الخدمات والتخصصات المشمولة",
      en: "Included Scopes & Disciplines",
    },
    items: cat.subServices.map((s) => ({
      title: s.title,
      description: s.summary,
      note: s.requiresAuthorizationNote,
    })),
    relatedLinks: engineeringCategoryGroups
      .filter((other) => other.slug !== cat.slug)
      .slice(0, 3)
      .map((other) => ({ slug: other.slug, title: other.title })),
  }));

  const investmentPage: ServicePageData = {
    slug: "real-estate-investment-advisory",
    eyebrow: {
      ar: "الاستشارات الاستثمارية",
      en: "Investment Advisory",
    },
    title: investmentAdvisoryCopy.eyebrow,
    description: investmentAdvisoryCopy.description,
    fullDescription: investmentAdvisoryCopy.description,
    imageUrl: "/image/1.webp",
    itemsHeading: {
      ar: "نطاق خدمات الاستثمار والتطوير العقاري",
      en: "Real Estate Investment & Development Offerings",
    },
    items: investmentAdvisoryItems.map((item) => ({
      title: item.title,
      description: item.summary,
    })),
    relatedLinks: engineeringCategoryGroups.slice(0, 3).map((c) => ({
      slug: c.slug,
      title: c.title,
    })),
  };

  const existingCategorySlugs = new Set(categoryPages.map((p) => p.slug));
  const coreServicePages: ServicePageData[] = defaultSiteData.services
    .filter((srv) => !existingCategorySlugs.has(srv.slug))
    .map((srv) => ({
      slug: srv.slug,
      eyebrow: { ar: "الخدمات الهندسية", en: "Engineering Services" },
      title: srv.title,
      description: srv.shortDescription,
      fullDescription: srv.fullDescription,
      imageUrl: srv.imageUrl,
      itemsHeading: { ar: "المخرجات والنطاق الفني", en: "Technical Scope & Deliverables" },
      items: srv.deliverables.map((del) => {
        const splitIdxAr = del.ar.indexOf(":");
        const splitIdxEn = del.en.indexOf(":");
        return {
          title: {
            ar: splitIdxAr > 0 ? del.ar.slice(0, splitIdxAr).trim() : srv.title.ar,
            en: splitIdxEn > 0 ? del.en.slice(0, splitIdxEn).trim() : srv.title.en,
          },
          description: {
            ar: splitIdxAr > 0 ? del.ar.slice(splitIdxAr + 1).trim() : del.ar,
            en: splitIdxEn > 0 ? del.en.slice(splitIdxEn + 1).trim() : del.en,
          },
        };
      }),
      relatedLinks: engineeringCategoryGroups.slice(0, 3).map((c) => ({
        slug: c.slug,
        title: c.title,
      })),
    }));

  return [...categoryPages, investmentPage, ...coreServicePages];
}

export function generateStaticParams() {
  const pages = getAllServicePages();
  const params: Array<{ lang: string; slug: string }> = [];
  for (const lang of ["ar", "en"]) {
    for (const p of pages) {
      params.push({ lang, slug: p.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale: Locale = lang === "en" ? "en" : "ar";
  const page = getAllServicePages().find((p) => p.slug === slug);
  if (!page) return {};

  const brand = locale === "ar" ? "المدار للاستشارات الهندسية" : "Al Madar Engineering Consultancy";
  const title = `${page.title[locale]} — ${brand}`;
  const pageUrl = `${SITE_URL}/${locale}/services/${slug}`;
  const ogImageUrl = `${SITE_URL}/images/madar-og.png`;

  return {
    title,
    alternates: {
      canonical: pageUrl,
      languages: {
        ar: `${SITE_URL}/ar/services/${slug}`,
        en: `${SITE_URL}/en/services/${slug}`,
        "x-default": `${SITE_URL}/ar/services/${slug}`,
      },
    },
    openGraph: {
      title,
      url: pageUrl,
      siteName: brand,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      type: "website",
      images: [{ url: ogImageUrl }],
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (lang !== "ar" && lang !== "en") notFound();
  const locale: Locale = lang;

  const page = getAllServicePages().find((p) => p.slug === slug);
  if (!page) notFound();

  const data = await fetchSiteData();
  return <ServicePageView locale={locale} page={page} contact={data.contact} />;
}
