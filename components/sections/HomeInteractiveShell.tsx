"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ArticleItem, Locale, ProjectItem, ServiceItem, SiteData } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { NeutralImagePlaceholder } from "@/components/ui/NeutralImagePlaceholder";
import { ModalDrawer } from "@/components/ui/ModalDrawer";
import { GsapScrollOrchestrator } from "@/components/ui/GsapScrollOrchestrator";
import { BoxIcon } from "@/components/ui/BoxIcon";
import { LightboxGallery } from "@/components/ui/LightboxGallery";
import { HeroSection } from "@/components/sections/HeroSection";
import { SelectedProjectsSection } from "@/components/sections/SelectedProjectsSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { StatsSection } from "@/components/sections/StatsSection";
import { ApproachSection } from "@/components/sections/ApproachSection";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { InvestmentAdvisorySection } from "@/components/sections/InvestmentAdvisorySection";
import { AccreditationsSection } from "@/components/sections/AccreditationsSection";
import { InquiryCtaSection } from "@/components/sections/InquiryCtaSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { trackEvent } from "@/lib/analytics";
import { getProjectCategoryLabel } from "@/lib/data/projectCategories";

interface HomeInteractiveShellProps {
  locale: Locale;
  data: SiteData;
}

export function HomeInteractiveShell({ locale, data }: HomeInteractiveShellProps) {
  const ui = getUi(locale);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(null);
  const [preselectedService, setPreselectedService] = useState<string>("");

  const projectsWithCanonicalCategories = useMemo(
    () =>
      data.projects.map((project) => ({
        ...project,
        categoryLabel: getProjectCategoryLabel(data.projectCategories, project),
      })),
    [data.projectCategories, data.projects]
  );
  const visibleProjects = projectsWithCanonicalCategories.filter((p) => p.visible !== false);
  const heroProjects = visibleProjects.filter((p) => p.heroShowcase);
  const showcaseList = heroProjects.length > 0 ? heroProjects : visibleProjects;

  const handleRequestServiceConsultation = (srv: ServiceItem) => {
    setPreselectedService(srv.title[locale]);
    setSelectedService(null);
    setTimeout(() => {
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleQuickServiceSelect = (serviceTitle: string) => {
    setPreselectedService(serviceTitle);
    setSelectedService(null);
    setTimeout(() => {
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <>
      <GsapScrollOrchestrator locale={locale} />
      <HeroSection
        locale={locale}
        hero={data.hero}
        showcaseProjects={showcaseList}
      />

      <AboutSection locale={locale} about={data.about} />

      <ServicesSection
        locale={locale}
        copy={data.sectionCopy}
        services={data.services}
        quickServices={data.quickServices}
        onSelectService={setSelectedService}
        onQuickServiceSelect={handleQuickServiceSelect}
      />

      <SelectedProjectsSection
        locale={locale}
        copy={data.sectionCopy}
        projects={projectsWithCanonicalCategories}
        categories={data.projectCategories}
        onSelectProject={setSelectedProject}
      />

      <ApproachSection
        locale={locale}
        copy={data.sectionCopy}
        principles={data.principles}
        articles={data.articles}
        onSelectArticle={setSelectedArticle}
      />

      <StatsSection locale={locale} copy={data.sectionCopy} stats={data.stats} />

      <PartnersSection
        locale={locale}
        copy={data.sectionCopy}
        partners={data.partners}
      />

      <AccreditationsSection locale={locale} />

      <ContactSection
        locale={locale}
        copy={data.sectionCopy}
        contact={data.contact}
        services={data.services}
        quickServices={data.quickServices}
        preselectedService={preselectedService}
      />

      {/* Fixed Floating Call & WhatsApp Action Buttons */}
      {(data.contact.phone || data.contact.whatsapp) && (
        <div className="fixed bottom-3 end-3 z-40 flex flex-col items-center gap-2 pb-[env(safe-area-inset-bottom)] sm:bottom-6 sm:end-6 sm:gap-3">
          {data.contact.phone && (
            <a
              href={`tel:${data.contact.phone.replace(/[^\d+]/g, "")}`}
              aria-label={ui.contact.callNow}
              onClick={() => trackEvent("phone_click", { location: "floating_button" })}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-ink text-bg shadow-lg transition-transform duration-300 hover:scale-105 hover:bg-ink-body focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink sm:h-14 sm:w-14"
            >
              <BoxIcon name="phone" className="h-5 w-5" />
            </a>
          )} 
          {data.contact.whatsapp && (
            <a
              href={`https://wa.me/${data.contact.whatsapp.replace(/[^\d]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={ui.contact.whatsappAction}
              onClick={() => trackEvent("whatsapp_click", { location: "floating_button" })}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-ink text-bg shadow-lg transition-transform duration-300 hover:scale-105 hover:bg-ink-body focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink sm:h-14 sm:w-14"
            >
              <BoxIcon name="whatsapp" className="h-6 w-6" />
            </a>
          )}
        </div>
      )}

      {/* Project Detail Modal */}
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
        {selectedProject && (
          <div className="space-y-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="project-title text-ink sm:text-3xl">
                  {selectedProject.title[locale]}
                </h2>
                <span className="font-mono text-xs text-muted" dir="ltr">
                  {selectedProject.year}
                </span>
              </div>
              <p className="project-meta mt-2 font-mono text-olive">
                {selectedProject.sectorLabel[locale]} · {selectedProject.location[locale]}
              </p>
              <p className="project-copy mt-4 text-ink-body">
                {selectedProject.summary[locale]}
              </p>
            </div>

            <div className="grid gap-6 border-y border-hairline py-6 sm:grid-cols-2">
              {selectedProject.clientLabel && (
                <div>
                  <h3 className="project-field-label font-mono text-olive">{ui.projects.clientLabel}</h3>
                  <p className="project-field-value mt-2 text-ink">{selectedProject.clientLabel[locale]}</p>
                </div>
              )}
              {selectedProject.area && (
                <div>
                  <h3 className="project-field-label font-mono text-olive">{ui.projects.areaLabel}</h3>
                  <p className="project-field-value mt-2 text-ink">{selectedProject.area[locale]}</p>
                </div>
              )}
              <div>
                <h3 className="project-field-label font-mono text-olive">{ui.projects.challengeLabel}</h3>
                <p className="project-copy mt-2 text-ink-body">
                  {selectedProject.challenge[locale]}
                </p>
              </div>
              <div>
                <h3 className="project-field-label font-mono text-olive">{ui.projects.solutionLabel}</h3>
                <p className="project-copy mt-2 text-ink-body">
                  {selectedProject.solution[locale]}
                </p>
              </div>
            </div>

            {selectedProject.disciplines.length > 0 && (
              <div>
                <p className="font-mono text-xs text-olive">{ui.projects.scopeLabel}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {selectedProject.disciplines.map((d, i) => (
                    <li
                      key={i}
                      className="border border-hairline bg-surface px-3 py-1 font-mono text-xs text-ink"
                    >
                      {d[locale]}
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

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
              <button
                type="button"
                onClick={() => {
                  const idx = visibleProjects.findIndex((p) => p.id === selectedProject.id);
                  if (idx !== -1 && visibleProjects.length > 1) {
                    const prev =
                      visibleProjects[(idx - 1 + visibleProjects.length) % visibleProjects.length];
                    setSelectedProject(prev);
                  }
                }}
                className="font-mono text-xs text-muted hover:text-ink"
              >
                <span className="dir-flip me-1.5">←</span>
                {ui.projects.prevProject}
              </button>

              <button
                type="button"
                onClick={() => {
                  const idx = visibleProjects.findIndex((p) => p.id === selectedProject.id);
                  if (idx !== -1 && visibleProjects.length > 1) {
                    const next = visibleProjects[(idx + 1) % visibleProjects.length];
                    setSelectedProject(next);
                  }
                }}
                className="font-mono text-xs text-ink hover:text-olive"
              >
                {ui.projects.nextProject}
                <span className="dir-flip ms-1.5">→</span>
              </button>
            </div>
          </div>
        )}
      </ModalDrawer>

      {/* Service Detail Modal */}
      <ModalDrawer
        open={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        title={selectedService ? `${ui.nav.services} · ${selectedService.title[locale]}` : ""}
        closeLabel={ui.projects.closeLightbox}
      >
        {selectedService && (
          <div className="grid gap-8 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden bg-surface min-h-[420px] sm:min-h-[520px]">
                {selectedService.imageUrl ? (
                  <Image
                    src={selectedService.imageUrl}
                    alt={selectedService.title[locale]}
                    fill
                    sizes="(min-width: 640px) 640px, 92vw"
                    className="object-contain"
                  />
                ) : (
                  <NeutralImagePlaceholder locale={locale} label={selectedService.title[locale]} />
                )}
              </div>
            </div>
            <div className="space-y-5 sm:col-span-7">
              <h2 className="text-2xl font-medium text-ink">{selectedService.title[locale]}</h2>
              <p className="text-sm leading-relaxed text-ink-body">
                {selectedService.fullDescription[locale]}
              </p>

              <div className="border-t border-hairline pt-4">
                <p className="font-mono text-xs text-olive">{ui.services.deliverablesLabel}</p>
                <ul className="mt-3 divide-y divide-hairline border-b border-hairline">
                  {selectedService.deliverables.map((del, i) => (
                    <li key={i} className="flex items-baseline gap-3 py-2.5 text-sm text-ink">
                      <span className="font-mono text-xs text-olive">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{del[locale]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleRequestServiceConsultation(selectedService)}
                  className="inline-flex items-center gap-2.5 bg-ink px-6 py-3 text-xs font-medium text-bg transition-colors hover:bg-olive"
                >
                  <span>{ui.services.inquireService}</span>
                  <BoxIcon name={locale === "ar" ? "arrow-left" : "arrow-right"} className="h-4 w-4" />
                </button>
                <Link
                  href={`/${locale}/services/${selectedService.slug}`}
                  onClick={() => setSelectedService(null)}
                  className="inline-flex items-center gap-2 border border-hairline px-5 py-3 font-mono text-xs text-ink transition-colors hover:border-olive hover:text-olive"
                >
                  <span>{locale === "ar" ? "تفاصيل الصفحة الكاملة" : "Full Service Page"}</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </ModalDrawer>

      {/* Article Detail Modal */}
      <ModalDrawer
        open={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        title={
          selectedArticle
            ? `${selectedArticle.category[locale]} · ${selectedArticle.publishedAt}`
            : ""
        }
        closeLabel={ui.projects.closeLightbox}
      >
        {selectedArticle && (
          <article className="space-y-6">
            <div>
              <p className="font-mono text-xs text-olive">
                {selectedArticle.category[locale]} · {selectedArticle.readTime[locale]}
              </p>
              <h2 className="mt-3 text-2xl font-medium leading-snug text-ink sm:text-3xl">
                {selectedArticle.title[locale]}
              </h2>
            </div>

            {selectedArticle.coverImage && (
              <div className="relative aspect-[16/9] overflow-hidden bg-surface">
                <Image
                  src={selectedArticle.coverImage}
                  alt={selectedArticle.title[locale]}
                  fill
                  sizes="(min-width: 768px) 760px, 92vw"
                  className="object-cover"
                />
              </div>
            )}

            <div className="space-y-4 text-base leading-[1.85] text-ink-body">
              {selectedArticle.content[locale]
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean)
                .map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
            </div>
          </article>
        )}
      </ModalDrawer>
    </>
  );
}
