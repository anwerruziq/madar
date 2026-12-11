import Image from "next/image";
import Link from "next/link";
import type { ContactInfo, Locale, LocalizedText } from "@/types/cms";
import { Container } from "@/components/ui/Container";
import { BoxIcon } from "@/components/ui/BoxIcon";
import { SITE_URL } from "@/lib/seo";

export interface ServicePageSectionItem {
  title: LocalizedText;
  description: LocalizedText;
  note?: LocalizedText;
}

export interface ServicePageData {
  slug: string;
  eyebrow: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  fullDescription: LocalizedText;
  imageUrl: string;
  itemsHeading: LocalizedText;
  items: ServicePageSectionItem[];
  relatedLinks: Array<{ slug: string; title: LocalizedText }>;
}

interface ServicePageViewProps {
  locale: Locale;
  page: ServicePageData;
  contact: ContactInfo;
}

export function ServicePageView({ locale, page, contact }: ServicePageViewProps) {
  const arrowName = locale === "ar" ? "arrow-left" : "arrow-right";
  const cleanPhone = contact.phone.replace(/[^\d+]/g, "");
  const cleanWa = contact.whatsapp.replace(/[^\d]/g, "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: page.title[locale],
    description: page.fullDescription[locale],
    provider: {
      "@type": "Organization",
      name:
        locale === "ar"
          ? "المدار للاستشارات الهندسية (MADAREC)"
          : "Al Madar Engineering Consultancy (MADAREC)",
      url: SITE_URL,
    },
    areaServed: "SA",
  };

  return (
    <article className="bg-section-about-bg text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Band */}
      <section className="border-b border-on-band/15 bg-band py-16 text-on-band sm:py-24">
        <Container>
          {/* Breadcrumb Navigation */}
          <nav
            aria-label={locale === "ar" ? "مسار التنقل" : "Breadcrumb"}
            className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs text-on-band/70"
          >
            <Link href={`/${locale}`} className="transition-colors hover:text-olive">
              {locale === "ar" ? "الرئيسية" : "Home"}
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={`/${locale}#services`} className="transition-colors hover:text-olive">
              {locale === "ar" ? "الخدمات" : "Services"}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-surface">{page.title[locale]}</span>
          </nav>

          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-olive">
                {page.eyebrow[locale]}
              </p>
              <h1 className="t-section mt-3 font-medium tracking-[-0.025em] text-on-band">
                {page.title[locale]}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-on-band/80 sm:text-lg">
                {page.fullDescription[locale]}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={`/${locale}#contact`}
                  className="inline-flex min-h-12 items-center justify-center gap-2 bg-bg px-6 py-3 text-xs font-medium text-ink transition-colors hover:bg-olive hover:text-bg"
                >
                  <span>{locale === "ar" ? "اطلب عرضاً أو استشارة" : "Request Consultation"}</span>
                  <BoxIcon name={arrowName} className="h-4 w-4" />
                </Link>
                {cleanPhone && (
                  <a
                    href={`tel:${cleanPhone}`}
                    className="inline-flex min-h-12 items-center justify-center gap-2 border border-on-band/30 px-5 py-3 text-xs font-medium text-on-band transition-colors hover:border-olive hover:text-olive"
                  >
                    <BoxIcon name="phone" className="h-4 w-4" />
                    <span dir="ltr">{contact.phone}</span>
                  </a>
                )}
                {cleanWa && (
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 border border-on-band/30 px-5 py-3 text-xs font-medium text-on-band transition-colors hover:border-olive hover:text-olive"
                  >
                    <BoxIcon name="whatsapp" className="h-4 w-4 text-olive" />
                    <span>{locale === "ar" ? "واتساب" : "WhatsApp"}</span>
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden border border-on-band/15 bg-scrim min-h-[420px] sm:min-h-[520px]">
                <Image
                  src={page.imageUrl}
                  alt={page.title[locale]}
                  fill
                  priority
                  sizes="(min-width: 1024px) 960px, 94vw"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Sub-Services / Deliverables */}
      <section className="py-16 sm:py-24">
        <Container>
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
            {page.itemsHeading[locale]}
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {page.items.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between border border-hairline bg-surface-soft p-6"
              >
                <div>
                  <span className="font-mono text-xs text-olive">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2.5 text-lg font-medium text-ink">{item.title[locale]}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-body">
                    {item.description[locale]}
                  </p>
                </div>
                {item.note && (
                  <p className="mt-4 border-t border-hairline pt-3 font-mono text-[0.72rem] text-olive">
                    {item.note[locale]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Related Services & Back to Home */}
      <section className="border-t border-hairline bg-section-services-bg py-16">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-medium text-ink">
              {locale === "ar" ? "خدمات وتخصصات ذات صلة" : "Related Engineering Services"}
            </h2>
            <Link
              href={`/${locale}#projects`}
              className="font-mono text-xs text-olive underline underline-offset-4 hover:text-ink"
            >
              {locale === "ar" ? "استعرض المشاريع المنجزة" : "Explore Selected Projects"}
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {page.relatedLinks.map((rel) => (
              <Link
                key={rel.slug}
                href={`/${locale}/services/${rel.slug}`}
                className="flex items-center justify-between border border-hairline bg-bg px-5 py-4 text-sm font-medium text-ink transition-colors hover:border-olive hover:text-olive"
              >
                <span>{rel.title[locale]}</span>
                <BoxIcon name={arrowName} className="h-4 w-4 shrink-0" />
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </article>
  );
}
