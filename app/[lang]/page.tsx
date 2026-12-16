import type { Locale } from "@/types/cms";
import { fetchSiteData } from "@/lib/firebase/firestore";
import { HomeInteractiveShell } from "@/components/sections/HomeInteractiveShell";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = lang === "en" ? "en" : "ar";
  const data = await fetchSiteData();

  return <HomeInteractiveShell locale={locale} data={data} />;
}
