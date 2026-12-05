"use client";

import { useState } from "react";
import Image from "next/image";
import type { Locale, SectionCopy, ServiceItem } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { NeutralImagePlaceholder } from "@/components/ui/NeutralImagePlaceholder";
import { BoxIcon, type BoxIconName } from "@/components/ui/BoxIcon";

interface ServicesSectionProps {
  locale: Locale;
  copy: SectionCopy;
  services: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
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

export function ServicesSection({
  locale,
  copy,
  services,
  onSelectService,
}: ServicesSectionProps) {
  const ui = getUi(locale).services;
  const activeServices = services.filter((s) => s.active);
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const currentService = activeServices[hoveredIdx] ?? activeServices[0];
  const arrowName: BoxIconName = locale === "ar" ? "arrow-left" : "arrow-right";

  return (
    <section id="services" className="scroll-mt-20 bg-band py-24 text-on-band sm:py-32">
      <Container>
        <SectionHeading
          index="03"
          eyebrow={copy.servicesEyebrow[locale]}
          title={copy.servicesTitle[locale]}
          description={copy.servicesDescription[locale]}
          dark
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Interactive Editorial Service List on Dark KAZE Stage */}
          <ul className="border-t border-on-band/15 lg:col-span-8">
            {activeServices.map((srv, idx) => {
              const isSelected = idx === hoveredIdx;
              const num = String(idx + 1).padStart(2, "0");
              const iconName = SERVICE_ICON_MAP[srv.iconName] ?? "compass";
              return (
                <li
                  key={srv.id}
                  data-gsap-reveal="true"
                  data-gsap-delay={idx * 55}
                  className={`group relative border-b border-on-band/15 transition-colors duration-300 ${
                    isSelected ? "bg-on-band/10" : ""
                  }`}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onClick={() => onSelectService(srv)}
                    className="grid w-full cursor-pointer grid-cols-12 items-baseline gap-3 py-6 text-start transition-[padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:ps-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface sm:py-7"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute start-0 top-0 h-full w-0 bg-on-band/[0.06] transition-all duration-500 group-hover:w-full"
                    />
                    <span className="relative col-span-2 inline-flex items-center gap-2 font-mono text-xs text-surface/80 sm:col-span-1">
                      <span>{num}</span>
                    </span>
                    <h3
                      className={`relative col-span-10 inline-flex items-center gap-2.5 text-xl font-medium tracking-[-0.015em] transition-colors sm:col-span-5 sm:text-2xl ${
                        isSelected ? "text-on-band" : "text-on-band/80 group-hover:text-on-band"
                      }`}
                    >
                      <BoxIcon
                        name={iconName}
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          isSelected ? "text-surface" : "text-on-band/55 group-hover:text-surface"
                        }`}
                      />
                      <span>{srv.title[locale]}</span>
                    </h3>
                    <p className="relative col-span-10 col-start-3 text-sm leading-relaxed text-on-band/65 sm:col-span-5 sm:col-start-7">
                      {srv.shortDescription[locale]}
                    </p>
                    <span
                      aria-hidden="true"
                      className="relative col-span-1 hidden justify-self-end text-surface transition-transform duration-500 group-hover:translate-x-1.5 rtl:group-hover:-translate-x-1.5 sm:inline-flex"
                    >
                      <BoxIcon name={arrowName} className="h-5 w-5" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Architectural Detail Card (Visible on Mobile & Sticky on Desktop) */}
          {currentService && (
            <div className="lg:col-span-4">
              <div className="border border-hairline bg-bg p-6 text-ink shadow-2xl transition-all duration-300 lg:sticky lg:top-28">
                <div
                  key={currentService.id}
                  className="motion-safe:animate-[panel-swap_0.38s_cubic-bezier(0.16,1,0.3,1)_both]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                    {currentService.imageUrl ? (
                      <Image
                        src={currentService.imageUrl}
                        alt={currentService.title[locale]}
                        fill
                        loading="eager"
                        decoding="async"
                        sizes="360px"
                        className="object-cover transition-opacity duration-500"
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
                <button
                  type="button"
                  onClick={() => onSelectService(currentService)}
                  className="group mt-6 inline-flex items-center gap-2 bg-ink px-4 py-2.5 font-mono text-xs text-bg transition-colors hover:bg-ink-body"
                >
                  <span>{ui.exploreService}</span>
                  <BoxIcon
                    name={arrowName}
                    className="h-4 w-4 text-bg transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                  />
                </button>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
