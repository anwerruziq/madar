"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { Locale, ProjectCategory, ProjectItem, SectionCopy } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { NeutralImagePlaceholder } from "@/components/ui/NeutralImagePlaceholder";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BoxIcon } from "@/components/ui/BoxIcon";

interface SelectedProjectsSectionProps {
  locale: Locale;
  copy: SectionCopy;
  projects: ProjectItem[];
  categories?: ProjectCategory[];
  onSelectProject: (project: ProjectItem) => void;
}

export function SelectedProjectsSection({
  locale,
  copy,
  projects,
  onSelectProject,
}: SelectedProjectsSectionProps) {
  const ui = getUi(locale).projects;
  const [showAllPortfolio, setShowAllPortfolio] = useState(false);
  const allVisible = useMemo(
    () => projects.filter((p) => p.visible !== false),
    [projects]
  );
  const hasHeroShowcase = useMemo(
    () => allVisible.some((p) => p.heroShowcase),
    [allVisible]
  );
  const visibleProjects = useMemo(() => {
    if (showAllPortfolio || !hasHeroShowcase) return allVisible;
    const nonHero = allVisible.filter((p) => !p.heroShowcase);
    return nonHero.length > 0 ? nonHero : allVisible;
  }, [allVisible, hasHeroShowcase, showAllPortfolio]);

  const arrowName = locale === "ar" ? "arrow-left" : "arrow-right";

  return (
    <section id="projects" className="scroll-mt-20 bg-section-projects-bg py-24 text-ink sm:py-32">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ink/15 pb-8">
          <div className="max-w-2xl">
            <ScrollReveal type="line">
              <h2 className="t-section font-medium tracking-[-0.025em] text-ink">
                {copy.projectsTitle[locale]}
              </h2>
            </ScrollReveal>
            <ScrollReveal delayMs={80}>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                {copy.projectsDescription[locale]}
              </p>
            </ScrollReveal>
          </div>
          {hasHeroShowcase && allVisible.length > visibleProjects.length || showAllPortfolio ? (
            <button
              type="button"
              onClick={() => setShowAllPortfolio((prev) => !prev)}
              className="inline-flex items-center gap-2 border border-ink/25 px-4 py-2 font-mono text-xs text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg"
            >
              <span>
                {showAllPortfolio
                  ? locale === "ar"
                    ? "إخفاء مشاريع الواجهة"
                    : "Hide Featured Hero Works"
                  : `${copy.projectsAllLabel[locale]} (${allVisible.length})`}
              </span>
            </button>
          ) : null}
        </div>

        {/* Full-Bleed Edge-to-Edge KAZE Architectural Image Grid */}
        <div className="mt-12 grid gap-6 sm:gap-8 lg:grid-cols-12">
          {visibleProjects.map((project, idx) => {
              const colClass =
                idx % 4 === 0
                  ? "lg:col-span-7"
                  : idx % 4 === 1
                  ? "lg:col-span-5"
                  : idx % 4 === 2
                  ? "lg:col-span-5"
                  : "lg:col-span-7";
              const aspectClass =
                idx % 4 === 0 || idx % 4 === 3 ? "aspect-[16/10]" : "aspect-[4/3]";

              return (
                <ScrollReveal key={project.id} delayMs={(idx % 4) * 70} className={colClass}>
                  <button
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-hairline/70 bg-band text-start shadow-[0_4px_16px_rgba(41,45,50,0.06)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:hover:-translate-y-1.5 md:hover:shadow-[0_20px_40px_rgba(41,45,50,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                  >
                    <div
                      data-gsap-image="true"
                      className={`relative overflow-hidden bg-band ${aspectClass}`}
                    >
                      {project.coverImage ? (
                        <div data-gsap-image-scrub="true" className="absolute inset-0">
                          <Image
                            src={project.coverImage}
                            alt={project.title[locale]}
                            fill
                            loading="lazy"
                            decoding="async"
                            sizes="(min-width: 1200px) 660px, (min-width: 640px) 48vw, 94vw"
                            className="object-cover transition-[transform,scale] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                          />
                        </div>
                      ) : (
                        <NeutralImagePlaceholder
                          locale={locale}
                          dark
                          label={`${project.code} · ${project.categoryLabel[locale]}`}
                          className="transition-[transform,scale] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      )}

                      {/* Architectural Scrim & Overlaid Caption */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim/90 via-scrim/25 to-scrim/15 transition-opacity duration-500 group-hover:opacity-95"
                      />

                      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-5 font-mono text-[0.7rem] text-on-scrim/80">
                        <span>{project.code}</span>
                        <span dir="ltr">{project.year}</span>
                      </div>

                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                        <p className="font-mono text-[0.7rem] text-surface/80">
                          {project.categoryLabel[locale]} · {project.location[locale]}
                        </p>
                        <div className="mt-2 flex items-end justify-between gap-4">
                          <h3 className="font-kaze text-xl font-medium tracking-[-0.01em] text-on-scrim sm:text-2xl">
                            {project.title[locale]}
                          </h3>
                          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs text-surface transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                            <span>{ui.viewDetails}</span>
                            <BoxIcon name={arrowName} className="h-4 w-4" />
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className="mt-4 block h-px w-0 bg-on-scrim/80 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full"
                        />
                      </div>
                    </div>
                  </button>
                </ScrollReveal>
              );
            })}
        </div>
      </Container>
    </section>
  );
}
