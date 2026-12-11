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
      className="scroll-mt-20 border-t border-hairline bg-section-investment-bg py-24 text-ink sm:py-32"
    >
      <Container>
        <SectionHeading
          index="07"
          eyebrow={investmentAdvisoryCopy.eyebrow[locale]}
          title={investmentAdvisoryCopy.title[locale]}
          description={investmentAdvisoryCopy.description[locale]}
        />

        <p className="mt-6 inline-block border-s-2 border-olive ps-3 font-mono text-xs text-ink/70">
          {locale === "ar"
            ? "ملاحظة: الخدمات الاستشارية الاستثمارية المتخصصة (مثل دراسات أعلى وأفضل استخدام HBU وتحليلات العائد ROI/IRR/NPV) تقدم حسب نطاق التعاقد وبعد التحقق من متطلبات المشروع."
            : "Note: Specialized investment advisory offerings (such as HBU studies and ROI/IRR/NPV modeling) are scoped per engagement subject to project verification."}
        </p>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <ScrollReveal key={item.id} delayMs={(idx % 3) * 60}>
              <article className="flex h-full flex-col justify-between border border-hairline bg-surface-soft p-6 transition-colors duration-300 hover:border-olive/70 hover:bg-surface">
                <div>
                  <span className="font-mono text-xs text-olive">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-lg font-medium leading-snug text-ink sm:text-xl">
                    {item.title[locale]}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink/75">
                    {item.summary[locale]}
                  </p>
                  {item.deliverables.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-hairline pt-4 text-xs text-ink/70">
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
                    className="inline-flex min-h-10 items-center justify-center gap-2 border border-hairline px-4 py-2 font-mono text-xs text-ink transition-colors duration-300 hover:border-bronze hover:bg-bronze hover:text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze"
                  >
                    <span>{ctaLabel}</span>
                    <BoxIcon name={arrowName} className="h-4 w-4 text-ink transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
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
