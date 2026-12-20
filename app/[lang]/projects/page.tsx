import type { Metadata } from "next";
import type { Locale } from "@/types/cms";
import { fetchSiteData } from "@/lib/firebase/firestore";
import { SITE_URL } from "@/lib/seo";
import { ProjectsPageView } from "@/components/sections/ProjectsPageView";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = lang === "en" ? "en" : "ar";
  const title = locale === "en" ? "Projects | AL MADAR Engineering Consultancy" : "مشاريع المدار | المدار للاستشارات الهندسية";
  const pageUrl = `${SITE_URL}/${locale}/projects`;

  return {
    title,
    alternates: {
      canonical: pageUrl,
      languages: {
        ar: `${SITE_URL}/ar/projects`,
        en: `${SITE_URL}/en/projects`,
        "x-default": `${SITE_URL}/ar/projects`,
      },
    },
  };
}

export default async function ProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { lang } = await params;
  const locale: Locale = lang === "en" ? "en" : "ar";
  const query = await searchParams;
  const initialCategory = Array.isArray(query.category)
    ? query.category[0]
    : query.category;
  const data = await fetchSiteData();

  return (
    <ProjectsPageView
      locale={locale}
      data={data}
      initialCategory={initialCategory}
    />
  );
}
