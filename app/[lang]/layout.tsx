import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types/cms";
import { fetchSiteData } from "@/lib/firebase/firestore";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LangDirectionSync } from "@/components/layout/LangDirectionSync";
import { TrackingScripts } from "@/components/ui/TrackingScripts";

export function generateStaticParams() {
  return [{ lang: "ar" }, { lang: "en" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = lang === "en" ? "en" : "ar";
  const data = await fetchSiteData();

  return {
    title: data.seo.homeTitle[locale],
    description: data.seo.homeDescription[locale],
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ar: "/ar",
        en: "/en",
      },
    },
    openGraph: {
      title: data.seo.homeTitle[locale],
      description: data.seo.homeDescription[locale],
      locale: locale === "ar" ? "ar_SA" : "en_US",
      type: "website",
      images: data.seo.ogImage ? [{ url: data.seo.ogImage }] : undefined,
    },
  };
}

export default async function BilingualLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (lang !== "ar" && lang !== "en") {
    notFound();
  }
  const locale: Locale = lang;
  const data = await fetchSiteData();

  return (
    <div
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      style={{
        fontFamily:
          locale === "ar"
            ? "var(--font-arabic), var(--font-latin), system-ui, sans-serif"
            : "var(--font-latin), var(--font-arabic), system-ui, sans-serif",
      }}
      className="flex min-h-screen flex-col bg-bg text-ink"
    >
      <LangDirectionSync locale={locale} />
      <Header locale={locale} />
      <main className="flex-1">{children}</main>
      <Footer locale={locale} data={data} />
      <TrackingScripts locale={locale} />
    </div>
  );
}
