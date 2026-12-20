"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Locale, ProjectItem, SiteData } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { PROJECT_CATEGORIES, canonicalProjectCategory, canonicalProjectSlug, normalizeProjectCategorySlug } from "@/lib/data/projectCategories";
import { Container } from "@/components/ui/Container";
import { NeutralImagePlaceholder } from "@/components/ui/NeutralImagePlaceholder";
import { ModalDrawer } from "@/components/ui/ModalDrawer";
import { LightboxGallery } from "@/components/ui/LightboxGallery";
import { BoxIcon } from "@/components/ui/BoxIcon";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface ProjectsPageViewProps {
  locale: Locale;
  data: SiteData;
  initialCategory?: string;
}

export function ProjectsPageView({
  locale,
  data,
  initialCategory,
}: ProjectsPageViewProps) {
  const ui = getUi(locale);
  const router = useRouter();
  const visibleProjects = useMemo(
    () => data.projects
      .filter((project) => project.visible !== false && canonicalProjectCategory(project.categorySlug))
      .map((project) => {
        const category = canonicalProjectCategory(project.categorySlug)!;
        return { ...project, categorySlug: canonicalProjectSlug(project.categorySlug), categoryLabel: category.name };
      }),
    [data.projects]
  );
  const categories = PROJECT_CATEGORIES;
  const normalizedInitialCategory = initialCategory ? canonicalProjectSlug(initialCategory) : "";
  const validInitialCategory =
    normalizedInitialCategory && categories.some((category) => category.slug === normalizedInitialCategory)
      ? normalizedInitialCategory
      : "";
  const [selectedCategory, setSelectedCategory] = useState(validInitialCategory);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const displayedCategories = selectedCategory
    ? categories.filter(
        (category) =>
          normalizeProjectCategorySlug(category.slug) ===
          normalizeProjectCategorySlug(selectedCategory)
      )
    : categories;

  const updateCategory = (categorySlug: string) => {
    setSelectedCategory(categorySlug);
    const query = categorySlug ? `?category=${encodeURIComponent(categorySlug)}` : "";
    router.replace(`/${locale}/projects${query}`, { scroll: false });
  };

  const projectDetails = selectedProject ? (
    <div className="space-y-8">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="project-title text-ink sm:text-3xl">
            {selectedProject.title[locale]}
          </h2>
          <span className="font-mono text-xs text-muted" dir="ltr">
            {selectedProject.year && selectedProject.year !== "00" ? selectedProject.year : null}
          </span>
        </div>
        <p className="project-meta mt-2 font-mono text-olive">
          {selectedProject.categoryLabel[locale]} · {selectedProject.location[locale]}
        </p>
        <p className="project-copy mt-4 text-ink-body">
          {selectedProject.summary[locale]}
        </p>
      </div>

      <div className="grid gap-6 border-y border-hairline py-6 sm:grid-cols-2">
        {selectedProject.clientLabel?.[locale]?.trim() && (
          <div>
            <h3 className="project-field-label font-mono text-olive">
              {ui.projects.clientLabel}
            </h3>
            <p className="project-field-value mt-2 text-ink">
              {selectedProject.clientLabel[locale]}
            </p>
          </div>
        )}
        {selectedProject.area?.[locale]?.trim() && (
          <div>
            <h3 className="project-field-label font-mono text-olive">
              {ui.projects.areaLabel}
            </h3>
            <p className="project-field-value mt-2 text-ink">
              {selectedProject.area[locale]}
            </p>
          </div>
        )}
        {selectedProject.challenge[locale]?.trim() && <div>
          <h3 className="project-field-label font-mono text-olive">
            {ui.projects.challengeLabel}
          </h3>
          <p className="project-copy mt-2 text-ink-body">
            {selectedProject.challenge[locale]}
          </p>
        </div>}
        {selectedProject.solution[locale]?.trim() && <div>
          <h3 className="project-field-label font-mono text-olive">
            {ui.projects.solutionLabel}
          </h3>
          <p className="project-copy mt-2 text-ink-body">
            {selectedProject.solution[locale]}
          </p>
        </div>}
      </div>

      {selectedProject.disciplines.length > 0 && (
        <div>
          <p className="font-mono text-xs text-olive">{ui.projects.scopeLabel}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {selectedProject.disciplines.map((discipline, index) => (
              <li
                key={`${selectedProject.id}-discipline-${index}`}
                className="border border-hairline bg-surface px-3 py-1 font-mono text-xs text-ink"
              >
                {discipline[locale]}
              </li>
            ))}
          </ul>
        </div>
      )}

      <LightboxGallery
        images={Array.from(
          new Set([selectedProject.coverImage, ...selectedProject.gallery].filter(Boolean))
        )}
        title={selectedProject.title[locale]}
        locale={locale}
      />
    </div>
  ) : null;

  return (
    <section className="bg-bg py-16 text-ink sm:py-24 lg:py-28">
      <Container>
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-hairline pb-8">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-olive">
              {ui.nav.projects}
            </p>
            <h1 className="mt-5 t-section font-medium tracking-[-0.025em] text-bronze">
              {locale === "ar" ? "مشاريع المدار" : "AL MADAR Engineering Consultancy Projects"}
            </h1>
            <p className="t-subtitle mt-5 max-w-2xl text-ink-body">
              {data.sectionCopy.projectsDescription[locale]}
            </p>
          </div>

          <Link
            href={`/${locale}#home`}
            className="inline-flex items-center gap-2 border border-ink/25 px-4 py-2 font-mono text-xs text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <BoxIcon
              name={locale === "ar" ? "arrow-right" : "arrow-left"}
              className="h-4 w-4"
            />
            <span>{ui.nav.home}</span>
          </Link>
        </div>

        <nav
          aria-label={ui.nav.projects}
          className="mt-8 flex flex-wrap gap-2 border-b border-hairline/70 pb-6"
        >
          <button
            type="button"
            onClick={() => updateCategory("")}
            aria-pressed={selectedCategory === ""}
            className={`border px-4 py-2 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
              selectedCategory === ""
                ? "border-ink bg-ink text-bg"
                : "border-hairline text-ink hover:border-ink"
            }`}
          >
            {ui.projects.allCategories}
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => updateCategory(category.slug)}
              aria-pressed={selectedCategory === category.slug}
              className={`border px-4 py-2 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                selectedCategory === category.slug
                  ? "border-ink bg-ink text-bg"
                  : "border-hairline text-ink hover:border-ink"
              }`}
            >
              {category.name[locale]}
            </button>
          ))}
        </nav>

        <div className="mt-12 space-y-16">
          {displayedCategories.filter((category) => visibleProjects.some((project) => project.categorySlug === category.slug)).map((category) => {
            const categoryProjects = visibleProjects.filter(
              (project) =>
                normalizeProjectCategorySlug(project.categorySlug) ===
                normalizeProjectCategorySlug(category.slug)
            );

            return (
              <section
                key={category.id}
                id={`project-category-${category.slug}`}
                className="scroll-mt-28"
                aria-labelledby={`project-category-title-${category.slug}`}
              >
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline/70 pb-4">
                  <h2
                    id={`project-category-title-${category.slug}`}
                    className="t-card-title text-lg font-semibold text-bronze sm:text-2xl"
                  >
                    {category.name[locale]}
                  </h2>
                </div>

                {categoryProjects.length > 0 && (
                  <div className="mt-6 grid gap-6 sm:gap-8 lg:grid-cols-12">
                    {categoryProjects.map((project, index) => {
                      const colClass =
                        index % 4 === 0
                          ? "lg:col-span-7"
                          : index % 4 === 1
                            ? "lg:col-span-5"
                            : index % 4 === 2
                              ? "lg:col-span-5"
                              : "lg:col-span-7";
                      const aspectClass =
                        index % 4 === 0 || index % 4 === 3
                          ? "aspect-[16/10]"
                          : "aspect-[4/3]";

                      return (
                        <ScrollReveal
                          key={project.id}
                          delayMs={(index % 4) * 70}
                          className={colClass}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="group relative block w-full cursor-pointer overflow-hidden bg-band text-start transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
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
                                    className="object-cover transition-transform duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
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

                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-scrim/90 via-scrim/25 to-scrim/15 transition-opacity duration-500 group-hover:opacity-95"
                              />

                              <div className="absolute inset-x-0 bottom-0 p-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 sm:p-6">
                                <div className="flex items-end justify-between gap-4">
                                  <h3 className="project-title font-kaze line-clamp-1 tracking-[-0.01em] text-on-scrim">
                                    {project.title[locale]}
                                  </h3>
                                  <span className="project-meta inline-flex shrink-0 items-center gap-1.5 font-mono text-on-scrim/90 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                                    <span>{ui.projects.viewDetails}</span>
                                    <BoxIcon
                                      name={locale === "ar" ? "arrow-left" : "arrow-right"}
                                      className="h-4 w-4"
                                    />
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
                )}
              </section>
            );
          })}

          {displayedCategories.length === 0 && (
            <p className="border border-dashed border-hairline p-6 text-sm leading-relaxed text-muted">
              {ui.projects.emptyFilter}
            </p>
          )}
        </div>
      </Container>

      <ModalDrawer
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={
          selectedProject
            ? `${selectedProject.code} · ${selectedProject.categoryLabel[locale]}`
            : ""
        }
        closeLabel={ui.projects.closeLightbox}
      >
        {projectDetails}
      </ModalDrawer>
    </section>
  );
}
