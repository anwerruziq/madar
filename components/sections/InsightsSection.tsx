"use client";

import type { ArticleItem, Locale, SectionCopy } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BoxIcon } from "@/components/ui/BoxIcon";

interface InsightsSectionProps {
  locale: Locale;
  copy: SectionCopy;
  articles: ArticleItem[];
  onSelectArticle: (article: ArticleItem) => void;
}

export function InsightsSection({
  locale,
  copy,
  articles,
  onSelectArticle,
}: InsightsSectionProps) {
  const ui = getUi(locale).insights;
  const published = articles.filter((a) => a.published);

  return (
    <section id="insights" className="scroll-mt-20 bg-section-about-bg py-20 sm:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-hairline pb-8">
          <div>
            <ScrollReveal type="line">
              <h2 className="t-section font-medium tracking-[-0.025em] text-ink">
                {copy.insightsTitle[locale]}
              </h2>
            </ScrollReveal>
          </div>
          <span className="font-mono text-xs text-muted" dir="ltr">
            {String(published.length).padStart(2, "0")}
          </span>
        </div>

        {/* 12-Column Editorial Article List */}
        {published.length === 0 ? (
          <p className="mt-8 text-sm text-muted">{ui.emptyArticles}</p>
        ) : (
          <ul>
            {published.map((article, idx) => (
              <ScrollReveal key={article.id} delayMs={idx * 60}>
                <li className="group border-b border-hairline">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="grid w-full cursor-pointer grid-cols-12 items-baseline gap-x-4 gap-y-2 py-8 text-start transition-[padding] duration-500 hover:ps-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
                  >
                    <span className="col-span-12 font-mono text-xs text-muted sm:col-span-3 lg:col-span-2">
                      {article.category[locale]}
                    </span>

                    <h3 className="col-span-12 text-xl font-medium leading-snug tracking-[-0.015em] text-ink transition-colors duration-300 group-hover:text-olive sm:col-span-6 sm:text-2xl lg:col-span-6 lg:text-[1.65rem]">
                      {article.title[locale]}
                    </h3>

                    <time
                      dateTime={article.publishedAt}
                      dir="ltr"
                      className="col-span-6 font-mono text-xs text-muted sm:col-span-2 sm:text-end"
                    >
                      {article.publishedAt}
                    </time>

                    <span className="col-span-6 inline-flex items-center justify-end gap-2 font-mono text-xs text-muted sm:col-span-1 lg:col-span-2">
                      <span>{article.readTime[locale]}</span>
                      <BoxIcon
                        name={locale === "ar" ? "arrow-left" : "arrow-right"}
                        className="h-4 w-4 text-olive transition-transform duration-500 group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5"
                      />
                    </span>
                  </button>
                </li>
              </ScrollReveal>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
