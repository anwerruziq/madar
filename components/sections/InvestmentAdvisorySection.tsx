"use client";

import { useState } from "react";
import type { InvestmentAdvisoryItem, Locale } from "@/types/cms";
import { investmentAdvisoryCopy, investmentAdvisoryItems } from "@/lib/data/serviceCatalog";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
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
  const [activeIndex, setActiveIndex] = useState(0);
  const activeItems = items.filter((item) => item);
  const currentItem = activeItems[activeIndex] ?? activeItems[0];
  const arrowName = locale === "ar" ? "arrow-left" : "arrow-right";
  const ctaLabel = locale === "ar" ? "اطلب استشارة استثمارية" : "Request Investment Advisory";

  return (
    <section
      id="investment-advisory"
      className="scroll-mt-20 border-t border-hairline bg-section-investment-bg py-24 text-ink sm:py-32"
    >
      <Container>
        <SectionHeading
          index="07"
          eyebrow={investmentAdvisoryCopy.eyebrow[locale]}
          title={locale === "ar" ? "استشارات الاستثمار" : "Investment Advisory"}
          description={investmentAdvisoryCopy.description[locale]}
        />

        <p className="mt-6 inline-block border-s-2 border-olive ps-3 font-mono text-xs text-ink/70">
          {locale === "ar"
            ? "الخدمات الاستشارية المتخصصة تقدم حسب نطاق التعاقد وبعد التحقق من متطلبات المشروع."
            : "Specialized advisory services are scoped per engagement after project requirements are verified."}
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="border-t border-hairline lg:col-span-5">
            {activeItems.map((item, index) => {
              const isActive = item.id === currentItem?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => setActiveIndex(index)}
                  aria-pressed={isActive}
                  className={`grid min-h-16 w-full grid-cols-[2.25rem_1fr_auto] items-center gap-3 border-b border-hairline px-2 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive ${
                    isActive ? "bg-surface text-ink" : "text-ink/80 hover:bg-surface-soft"
                  }`}
                >
                  <span className="font-mono text-[0.68rem] text-olive">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-medium leading-snug sm:text-base">
                    {item.title[locale]}
                  </span>
                  <BoxIcon name={arrowName} className="h-4 w-4 text-ink/45" />
                </button>
              );
            })}
          </div>

          {currentItem && (
            <article key={currentItem.id} className="lg:col-span-7">
              <div className="border border-hairline bg-surface p-5 motion-safe:animate-[panel-swap_0.38s_cubic-bezier(0.16,1,0.3,1)_both] sm:p-7">
                <p className="font-mono text-xs text-olive">
                  {String(activeIndex + 1).padStart(2, "0")} / {String(activeItems.length).padStart(2, "0")}
                </p>
                <h3 className="mt-3 text-xl font-medium tracking-[-0.015em] text-ink sm:text-2xl">
                  {currentItem.title[locale]}
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-body">
                  {currentItem.summary[locale]}
                </p>

                {currentItem.deliverables.length > 0 && (
                  <ul className="mt-5 grid gap-2 border-t border-hairline pt-4 text-xs leading-relaxed text-ink/75 sm:grid-cols-2">
                    {currentItem.deliverables.map((deliverable, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-olive" />
                        <span>{deliverable[locale]}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <button
                  type="button"
                  onClick={() => onSelectAdvisory(currentItem.title[locale])}
                  className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 bg-ink px-4 py-2.5 text-xs font-medium text-bg transition-colors hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  <span>{ctaLabel}</span>
                  <BoxIcon name={arrowName} className="h-4 w-4" />
                </button>
              </div>
            </article>
          )}
        </div>
      </Container>
    </section>
  );
}
