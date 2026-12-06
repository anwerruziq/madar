"use client";

import type { InvestmentAdvisoryItem, Locale } from "@/types/cms";
import { investmentAdvisoryCopy, investmentAdvisoryItems } from "@/lib/data/serviceCatalog";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BoxIcon } from "@/components/ui/BoxIcon";

interface InvestmentAdvisorySectionProps {
  locale: Locale;
  items?: InvestmentAdvisoryItem[];
  onSelectAdvisory: (advisoryTitle: string) => void;
}

export function InvestmentAdvisorySection({
  locale,
  items = investmentAdvisoryItems,
  onSelectAdvisory,
}: InvestmentAdvisorySectionProps) {
  const arrowName = locale === "ar" ? "arrow-left" : "arrow-right";
  const ctaLabel =
    locale === "ar" ? "اطلب استشارة استثمارية" : "Request Investment Advisory";

  return (
    <section
      id="investment-advisory"
      className="scroll-mt-20 border-t border-on-band/15 bg-band py-24 text-on-band sm:py-32"
    >
      <Container>
        <SectionHeading
          index="07"
          eyebrow={investmentAdvisoryCopy.eyebrow[locale]}
          title={investmentAdvisoryCopy.title[locale]}
          description={investmentAdvisoryCopy.description[locale]}
          dark
        />

        <p className="mt-6 inline-block border-s-2 border-olive ps-3 font-mono text-xs text-on-band/70">
          {locale === "ar"
            ? "ملاحظة: الخدمات الاستشارية الاستثمارية المتخصصة (مثل دراسات أعلى وأفضل استخدام HBU وتحليلات العائد ROI/IRR/NPV) تقدم حسب نطاق التعاقد وبعد التحقق من متطلبات المشروع."
            : "Note: Specialized investment advisory offerings (such as HBU studies and ROI/IRR/NPV modeling) are scoped per engagement subject to project verification."}
        </p>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <ScrollReveal key={item.id} delayMs={(idx % 3) * 60}>
              <article className="flex h-full flex-col justify-between border border-on-band/15 bg-on-band/[0.04] p-6 transition-colors duration-300 hover:border-olive/70 hover:bg-on-band/[0.07]">
                <div>
                  <span className="font-mono text-xs text-olive">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-lg font-medium leading-snug text-on-band sm:text-xl">
                    {item.title[locale]}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-on-band/75">
                    {item.summary[locale]}
                  </p>
                  {item.deliverables.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-on-band/10 pt-4 text-xs text-on-band/70">
                      {item.deliverables.map((del, dIdx) => (
                        <li key={dIdx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-olive" />
                          <span>{del[locale]}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectAdvisory(item.title[locale])}
                    className="inline-flex items-center gap-2 font-mono text-xs text-surface transition-colors hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
                  >
                    <span>{ctaLabel}</span>
                    <BoxIcon name={arrowName} className="h-4 w-4" />
                  </button>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
