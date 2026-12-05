"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Locale, ProjectItem } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { Container } from "@/components/ui/Container";
import { NeutralImagePlaceholder } from "@/components/ui/NeutralImagePlaceholder";
import { BoxIcon } from "@/components/ui/BoxIcon";

interface HeroProjectShowcaseProps {
  locale: Locale;
  projects: ProjectItem[];
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  onPauseChange?: (paused: boolean) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function HeroProjectShowcase({
  locale,
  projects,
  activeIndex: controlledIndex,
  onActiveIndexChange,
  onPauseChange,
  onSelectProject,
}: HeroProjectShowcaseProps) {
  const ui = getUi(locale);
  const panels = projects.slice(0, 4);
  const [internalIndex, setInternalIndex] = useState(0);
  const [internalPaused, setInternalPaused] = useState(false);
  const activeIndex = controlledIndex ?? internalIndex;
  const setActiveIndex = (next: number) => {
    setInternalIndex(next);
    onActiveIndexChange?.(next);
  };
  const setPaused = (next: boolean) => {
    setInternalPaused(next);
    onPauseChange?.(next);
  };
  const panelRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const arrowName = locale === "ar" ? "arrow-left" : "arrow-right";
  const LOCK_HERO_PROJECT_MODAL = true;

  useEffect(() => {
    if (controlledIndex !== undefined || panels.length <= 1 || internalPaused) return;
    const timer = setInterval(() => {
      setInternalIndex((prev) => (prev + 1) % panels.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [controlledIndex, panels.length, internalPaused]);

  if (panels.length === 0) return null;

  const handleKeyNav = (idx: number, key: string) => {
    const isNext = locale === "ar" ? key === "ArrowLeft" : key === "ArrowRight";
    const isPrev = locale === "ar" ? key === "ArrowRight" : key === "ArrowLeft";
    if (!isNext && !isPrev) return;

    const nextIdx = isNext
      ? (idx + 1) % panels.length
      : (idx - 1 + panels.length) % panels.length;
    setActiveIndex(nextIdx);
    panelRefs.current[nextIdx]?.focus();
  };

  return (
    <Container className="pb-14 sm:pb-16">
      {/* Desktop / Tablet Horizontal Expanding Architectural Gallery */}
      <div
        data-gsap-image="true"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="hidden h-[460px] gap-1.5 sm:flex lg:h-[540px]"
      >
        {panels.map((project, idx) => {
          const isActive = idx === activeIndex;
          const hasImage = Boolean(project.coverImage);
          return (
            <button
              key={project.id}
              ref={(el) => {
                panelRefs.current[idx] = el;
              }}
              type="button"
              aria-label={project.title[locale]}
              onMouseEnter={() => setActiveIndex(idx)}
              onFocus={() => setActiveIndex(idx)}
              onKeyDown={(e) => handleKeyNav(idx, e.key)}
              onClick={() => {
                setActiveIndex(idx);
                if (!LOCK_HERO_PROJECT_MODAL) {
                  onSelectProject(project);
                }
              }}
              style={{ flexGrow: isActive ? 6 : 1 }}
              className="group relative block min-w-[40px] cursor-pointer overflow-hidden border border-on-band/20 bg-band text-start transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:min-w-[56px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface"
            >
              {hasImage ? (
                <Image
                  src={project.coverImage}
                  alt={project.title[locale]}
                  fill
                  priority={idx === 0}
                  loading="eager"
                  sizes="(min-width: 1200px) 760px, (min-width: 640px) 64vw, 82vw"
                  className={`object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isActive ? "scale-105 grayscale-0" : "scale-100 grayscale"
                  }`}
                />
              ) : (
                <div
                  className={`absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isActive ? "scale-[1.02]" : "scale-100"
                  }`}
                >
                  <NeutralImagePlaceholder
                    locale={locale}
                    dark={isActive}
                    label={
                      isActive ? `${project.code} — ${project.categoryLabel[locale]}` : ""
                    }
                    className="border-0"
                  />
                </div>
              )}

              <div
                aria-hidden="true"
                className={`absolute inset-0 bg-gradient-to-t ${
                  hasImage
                    ? "from-scrim/85 via-scrim/15 to-transparent"
                    : isActive
                    ? "from-scrim/80 via-scrim/20 to-transparent"
                    : "from-scrim/45 via-transparent to-transparent"
                }`}
              />

              {/* Collapsed Vertical Title */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                  isActive ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <span
                  className={`whitespace-nowrap font-mono text-xs [writing-mode:vertical-rl] rotate-180 ${
                    hasImage ? "text-on-scrim/90" : "text-ink"
                  }`}
                >
                  <span className="me-2 text-olive">{project.code}</span>
                  {project.title[locale]}
                </span>
              </div>

              {/* Active Bottom Editorial Metadata */}
              <div
                className={`absolute inset-x-0 bottom-0 p-6 transition-all duration-500 lg:p-8 ${
                  isActive
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-3 opacity-0"
                }`}
              >
                <p className="font-mono text-xs text-on-scrim/80">
                  <span className="text-olive">{project.code}</span>
                  {" · "}
                  {project.categoryLabel[locale]}
                  {" · "}
                  {project.location[locale]}
                </p>
                <h2 className="mt-2 text-2xl font-medium text-on-scrim lg:text-3xl">
                  {project.title[locale]}
                </h2>
                <span className="mt-3 inline-flex items-center gap-2 font-mono text-xs text-on-scrim">
                  <span>{ui.hero.viewProject}</span>
                  <BoxIcon
                    name={arrowName}
                    className="h-4 w-4 text-olive transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                  />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </Container>
  );
}
