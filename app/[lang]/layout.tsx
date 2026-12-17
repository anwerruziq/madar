import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/types/cms";
import { fetchSiteData } from "@/lib/firebase/firestore";
import { GOOGLE_FONTS_URL, SITE_URL } from "@/lib/seo";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LangDirectionSync } from "@/components/layout/LangDirectionSync";
import { TrackingScripts } from "@/components/ui/TrackingScripts";

export const dynamic = "force-dynamic";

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
  const pageUrl = `${SITE_URL}/${locale}`;
  const ogImageUrl = data.seo.ogImage
    ? data.seo.ogImage.startsWith("http")
      ? data.seo.ogImage
      : `${SITE_URL}${data.seo.ogImage}`
    : undefined;

  const title =
    locale === "ar"
      ? "المدار للاستشارات الهندسية"
      : "Al Madar Engineering Consultancy";

  return {
    title,
    alternates: {
      canonical: pageUrl,
      languages: {
        ar: `${SITE_URL}/ar`,
        en: `${SITE_URL}/en`,
        "x-default": `${SITE_URL}/ar`,
      },
    },
    openGraph: {
      title,
      url: pageUrl,
      siteName: title,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      type: "website",
      images: ogImageUrl ? [{ url: ogImageUrl }] : undefined,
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
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preload" as="style" href={GOOGLE_FONTS_URL} />
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
      <body
        suppressHydrationWarning
        style={{
          fontFamily:
            locale === "ar"
              ? "var(--font-arabic), var(--font-latin), system-ui, sans-serif"
              : "var(--font-latin), var(--font-arabic), system-ui, sans-serif",
        }}
        className="flex min-h-screen flex-col bg-bg font-sans text-ink antialiased"
      >
        <LangDirectionSync locale={locale} />
        <Header locale={locale} />
        <main className="flex-1">{children}</main>
        <Footer locale={locale} data={data} />
        <TrackingScripts locale={locale} />
      </body>
    </html>
  );
}
