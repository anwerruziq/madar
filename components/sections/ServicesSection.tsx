"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type {
  Locale,
  SectionCopy,
  ServiceItem,
  QuickServiceItem,
} from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { engineeringCategoryGroups } from "@/lib/data/serviceCatalog";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { NeutralImagePlaceholder } from "@/components/ui/NeutralImagePlaceholder";
import { BoxIcon, type BoxIconName } from "@/components/ui/BoxIcon";

interface ServicesSectionProps {
  locale: Locale;
  copy: SectionCopy;
  services: ServiceItem[];
  quickServices: QuickServiceItem[];
  onSelectService: (service: ServiceItem) => void;
  onQuickServiceSelect: (serviceTitle: string) => void;
}

const SERVICE_ICON_MAP: Record<string, BoxIconName> = {
  Building2: "buildings",
  Compass: "compass",
  Map: "map-alt",
  FileCheck2: "shield-check",
  Ruler: "ruler",
  FolderKanban: "task",
  Calculator: "calculator",
  FileText: "file",
  Landmark: "landmark",
  Layers: "briefcase",
  Grid3X3: "buildings",
  Cpu: "compass",
  HardHat: "shield-check",
};

// Clear engineering line icons for the 9 quick services, matched to the reference image.
const QUICK_SERVICE_ICON_MAP: Record<string, BoxIconName> = {
  "رخص البناء": "file",
  "الرفع المساحي": "ruler",
  "التصميم الهندسي": "compass",
  "شهادات الإشغال": "shield-check",
  "فرز الوحدات العقارية": "buildings",
  "الإشراف الهندسي": "task",
  "الدراسات المرورية": "map-alt",
  "دراسات الجدوى": "bar-chart",
  "التطوير العقاري": "landmark",
};

const QUICK_SERVICE_ICON_MAP_EN: Record<string, BoxIconName> = {
  "Building Permits": "file",
  "Land Surveying": "ruler",
  "Engineering Design": "compass",
  "Occupancy Certificates": "shield-check",
  "Real Estate Unit Subdivision": "buildings",
  "Engineering Supervision": "task",
  "Traffic Studies": "map-alt",
  "Feasibility Studies": "bar-chart",
  "Real Estate Development": "landmark",
};

export function ServicesSection({
  locale,
  copy,
  services,
  quickServices,
  onSelectService,
  onQuickServiceSelect,
}: ServicesSectionProps) {
  const ui = getUi(locale).services;
  const activeServices = services.filter((s) => s.active);
  const activeQuickServices = quickServices.filter((q) => q.active);
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [activeCategoryCode, setActiveCategoryCode] = useState<string>("A");
  const currentService = activeServices[hoveredIdx] ?? activeServices[0];
  const currentCategory =
    engineeringCategoryGroups.find((c) => c.code === activeCategoryCode) ??
    engineeringCategoryGroups[0];
  const arrowName: BoxIconName = locale === "ar" ? "arrow-left" : "arrow-right";

  return (
    <section id="services" className="scroll-mt-20 bg-section-services-bg py-24 text-ink sm:py-32">
      <Container>
        <SectionHeading
          index="03"
          eyebrow={copy.servicesEyebrow[locale]}
          title={copy.servicesTitle[locale]}
          description={copy.servicesDescription[locale]}
        />

        {/* Quick Services Grid — How Can We Help You */}
        <div className="mt-16 border-t border-hairline pt-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-olive">
                {copy.quickServicesTitle[locale]}
              </p>
              <h2 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
                {copy.quickServicesTitle[locale]}
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-body sm:text-lg">
                {copy.quickServicesDescription[locale]}
              </p>
            </div>
            <a
              href="#contact"
              onClick={(event) => {
                event.preventDefault();
                onQuickServiceSelect("");
              }}
              className="inline-flex min-h-10 items-center justify-center gap-2 bg-[#8A7A64] px-5 py-2.5 text-xs font-medium text-bg transition-colors hover:bg-[#75664F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A7A64]"
            >
              <span>
                {locale === "ar" ? "اطلب عرض سعر لمشروعك" : "Request a Quote for Your Project"}
              </span>
              <BoxIcon
                name={arrowName}
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              />
            </a>
          </div>

          {activeQuickServices.length > 0 && (
            <div className="grid grid-cols-1 gap-2 border-t border-hairline">
              {activeQuickServices.map((qs, index) => {
                const iconName =
                  QUICK_SERVICE_ICON_MAP[qs.title.ar] ??
                  QUICK_SERVICE_ICON_MAP_EN[qs.title.en] ??
                  "compass";
                return (
                  <button
                    key={qs.id}
                    type="button"
                    data-gsap-reveal="true"
                    data-gsap-delay={index * 35}
                    onClick={() => onQuickServiceSelect(qs.title[locale])}
                    className="group grid min-h-[104px] w-full grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)_1.5rem] items-center gap-3 border-b border-hairline bg-surface-soft px-3.5 py-4 text-start transition-colors duration-300 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive sm:min-h-[120px] sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)_2rem] sm:gap-5 sm:px-6 sm:py-5"
                  >
                    <span className="flex min-w-0 items-center gap-3 sm:gap-4">
                      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-hairline bg-bg text-ink/75 transition-colors duration-300 group-hover:border-olive/50 group-hover:text-olive sm:h-14 sm:w-14">
                        <BoxIcon name={iconName} className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-medium leading-[1.35] text-ink sm:text-base">
                        {qs.title[locale]}
                      </span>
                    </span>

                    <span className="min-w-0 text-[0.68rem] leading-[1.65] text-ink-body sm:text-sm sm:leading-[1.75]">
                      {qs.description[locale]}
                    </span>

                    <span className="inline-flex justify-end text-ink/45 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                      <BoxIcon name={arrowName} className="h-4 w-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Interactive Editorial Service List */}
        <div className="mt-24 border-t border-hairline pt-16">
          <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
            <ul className="max-h-[420px] overflow-y-auto border-t border-hairline pe-1 sm:max-h-[500px] lg:col-span-8 lg:max-h-[540px]">
              {activeServices.map((srv, idx) => {
                const isSelected = idx === hoveredIdx;
                const num = String(idx + 1).padStart(2, "0");
                const iconName = SERVICE_ICON_MAP[srv.iconName] ?? "compass";
                return (
                  <li
                    key={srv.id}
                    data-gsap-reveal="true"
                    data-gsap-delay={idx * 55}
                    className={`group relative border-b border-hairline transition-colors duration-300 ${
                      isSelected ? "bg-surface" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onFocus={() => setHoveredIdx(idx)}
                      onClick={() => onSelectService(srv)}
                      className="grid w-full cursor-pointer grid-cols-12 items-baseline gap-3 py-6 text-start transition-[padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:ps-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink sm:py-7"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute start-0 top-0 h-full w-0 bg-ink/[0.04] transition-all duration-500 group-hover:w-full"
                      />
                      <span className="relative col-span-2 inline-flex items-center gap-2 font-mono text-xs text-ink/60 sm:col-span-1">
                        <span>{num}</span>
                      </span>
                      <h3
                        className={`relative col-span-10 inline-flex items-center gap-2.5 text-xl font-medium tracking-[-0.015em] transition-colors sm:col-span-5 sm:text-2xl ${
                          isSelected ? "text-ink" : "text-ink/85 group-hover:text-ink"
                        }`}
                      >
                        <BoxIcon
                          name={iconName}
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            isSelected ? "text-olive" : "text-ink/50 group-hover:text-olive"
                          }`}
                        />
                        <span>{srv.title[locale]}</span>
                      </h3>
                      <p className="relative col-span-10 col-start-3 text-sm leading-relaxed text-ink/70 sm:col-span-5 sm:col-start-7">
                        {srv.shortDescription[locale]}
                      </p>
                      <span
                        aria-hidden="true"
                        className="relative col-span-1 hidden justify-self-end text-ink transition-transform duration-500 group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5 sm:inline-flex"
                      >
                        <BoxIcon name={arrowName} className="h-5 w-5" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Architectural Detail Card */}
            {currentService && (
              <div className="lg:col-span-4">
                <div className="border border-hairline bg-surface p-6 text-ink shadow-sm transition-all duration-300 lg:sticky lg:top-28">
                  <div
                    key={currentService.id}
                    className="motion-safe:animate-[panel-swap_0.38s_cubic-bezier(0.16,1,0.3,1)_both]"
                  >
                    <div className="relative aspect-[16/10] min-h-[220px] overflow-hidden bg-surface-soft sm:min-h-[260px] lg:min-h-[300px]">
                      {currentService.imageUrl ? (
                        <Image
                          src={currentService.imageUrl}
                          alt={currentService.title[locale]}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="720px"
                          className="object-contain transition-opacity duration-500"
                        />
                      ) : (
                        <NeutralImagePlaceholder
                          locale={locale}
                          label={currentService.title[locale]}
                        />
                      )}
                    </div>
                    <p className="mt-5 font-mono text-xs text-muted">
                      {String(hoveredIdx + 1).padStart(2, "0")} / {String(activeServices.length).padStart(2, "0")} · {copy.servicesEyebrow[locale]}
                    </p>
                    <h4 className="mt-2 text-xl font-medium text-ink">
                      {currentService.title[locale]}
                    </h4>
                    <p className="mt-3 text-sm leading-relaxed text-ink-body">
                      {currentService.fullDescription[locale]}
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onQuickServiceSelect(currentService.title[locale])}
                      className="group inline-flex items-center gap-2 bg-[#8A7A64] px-4 py-2.5 font-mono text-xs text-bg transition-colors duration-300 hover:bg-[#75664F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8A7A64]"
                    >
                      <span>
                        {locale === "ar" ? "اطلب استشارة هندسية" : "Request Consultation"}
                      </span>
                      <BoxIcon
                        name={arrowName}
                        className="h-4 w-4 text-bg transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectService(currentService)}
                      className="inline-flex items-center gap-2 border border-ink/25 px-4 py-2.5 font-mono text-xs text-ink transition-colors hover:border-ink hover:bg-surface"
                    >
                      <span>{ui.exploreService}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Structured Engineering Service Categories (A–E) */}
        <div className="mt-24 border-t border-hairline pt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-olive">
                {locale === "ar" ? "التصنيف الهندسي المعتمد" : "Engineering Service Categories"}
              </p>
              <h3 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
                {locale === "ar"
                  ? "الخدمات الهندسية حسب التخصص"
                  : "Specialized Engineering Disciplines (A–E)"}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={locale === "ar" ? "فئات الخدمات الهندسية" : "Engineering service categories"}>
              {engineeringCategoryGroups.map((cat) => {
                const isActive = cat.code === activeCategoryCode;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategoryCode(cat.code)}
                    className={`min-h-10 border px-4 py-2 font-mono text-xs transition-colors ${
                      isActive
                        ? "border-olive bg-olive text-ink"
                        : "border-hairline bg-transparent text-ink/80 hover:border-ink hover:text-ink"
                    }`}
                  >
                    {cat.code} · {cat.title[locale]}
                  </button>
                );
              })}
            </div>
          </div>

          {currentCategory && (
            <div className="mt-8 border border-hairline bg-surface-soft p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-5">
                <div className="max-w-3xl">
                  <span className="font-mono text-xs text-olive">
                    {locale === "ar" ? `الفئة ${currentCategory.code}` : `Category ${currentCategory.code}`}
                  </span>
                  <h4 className="mt-1 text-xl font-medium text-ink sm:text-2xl">
                    {currentCategory.title[locale]}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink/75">
                    {currentCategory.fullDescription[locale]}
                  </p>
                </div>
                <Link
                  href={`/${locale}/services/${currentCategory.slug}`}
                  className="inline-flex min-h-10 items-center gap-2 border border-hairline px-4 py-2 font-mono text-xs text-ink transition-colors hover:border-olive hover:bg-olive hover:text-bg"
                >
                  <span>
                    {locale === "ar" ? "صفحة الخدمة الكاملة" : "Full Service Page"}
                  </span>
                  <BoxIcon name={arrowName} className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {currentCategory.subServices.map((sub) => (
                  <div
                    key={sub.slug}
                    className="border border-hairline bg-bg p-4"
                  >
                    <h5 className="text-sm font-medium text-ink">{sub.title[locale]}</h5>
                    <p className="mt-2 text-xs leading-relaxed text-ink/70">
                      {sub.summary[locale]}
                    </p>
                    {sub.requiresAuthorizationNote && (
                      <p className="mt-2 font-mono text-[0.7rem] text-olive">
                        {sub.requiresAuthorizationNote[locale]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
