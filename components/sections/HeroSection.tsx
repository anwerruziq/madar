"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { HeroContent, Locale, ProjectItem } from "@/types/cms";
import { trackEvent } from "@/lib/analytics";
import { Container } from "@/components/ui/Container";
import { BoxIcon } from "@/components/ui/BoxIcon";
import { HeroProjectShowcase } from "./HeroProjectShowcase";

interface HeroSectionProps {
  locale: Locale;
  hero: HeroContent;
  showcaseProjects: ProjectItem[];
}

export function HeroSection({
  locale,
  hero,
  showcaseProjects,
}: HeroSectionProps) {
  const router = useRouter();
  const slides = showcaseProjects.slice(0, 4);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [showcasePaused, setShowcasePaused] = useState(false);
  const activeSlide = slides[activeSlideIndex] ?? slides[0];
  const leadHeroImage = activeSlide?.coverImage || slides.find((p) => Boolean(p.coverImage))?.coverImage;
  const arrowName = locale === "ar" ? "arrow-left" : "arrow-right";

  const openProjects = (categorySlug?: string) => {
    const query = categorySlug ? `?category=${encodeURIComponent(categorySlug)}` : "";
    router.push(`/${locale}/projects${query}`);
  };

  useEffect(() => {
    if (slides.length <= 1 || showcasePaused) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [slides.length, showcasePaused]);

  return (
    <section
      id="home"
      className="relative scroll-mt-20 overflow-hidden border-b border-on-band/15 bg-section-hero-bg text-on-band"
    >
      {/* Background Architectural Photo (Synced with active showcase project on Desktop & Mobile) */}
      {slides.length > 0 ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {slides.map((proj, idx) => {
            const isCurrent = idx === activeSlideIndex;
            return proj.coverImage ? (
              <Image
                key={proj.id}
                src={proj.coverImage}
                alt=""
                fill
                priority={idx === 0}
                loading="eager"
                decoding="async"
                sizes="100vw"
                className={`object-cover transition-all duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isCurrent
                    ? "scale-100 opacity-75 brightness-75 sm:scale-100 sm:opacity-55 sm:brightness-90"
                    : "scale-105 opacity-0 sm:scale-105 sm:opacity-0"
                }`}
              />
            ) : null;
          })}
          <div className="absolute inset-0 bg-gradient-to-t from-scrim/95 via-scrim/65 to-scrim/35 sm:from-band/90 sm:via-band/70 sm:to-band/75" />
        </div>
      ) : (
        leadHeroImage && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <Image
              src={leadHeroImage}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-75 brightness-75 sm:opacity-20 sm:brightness-50"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-scrim/95 via-scrim/55 to-scrim/25 sm:from-scrim/80 sm:via-band/80 sm:to-band" />
          </div>
        )
      )}

      {/* Mobile SaudConsult-Inspired Full-Bleed Architectural Banner (< sm) */}
      <Container className="relative z-10 sm:hidden">
        <div className="flex min-h-[78dvh] flex-col justify-end gap-6 pt-12 pb-10">
          <h1 className="t-display font-medium tracking-[-0.02em] text-on-scrim">
            <span
              className="block reveal-load reveal-load--line"
              style={{ ["--reveal-delay" as string]: "60ms" }}
            >
              {hero.headlineLine1[locale]}
            </span>
            <span
              className="block reveal-load reveal-load--line"
              style={{ ["--reveal-delay" as string]: "140ms" }}
            >
              {hero.headlineLine2[locale]}
            </span>
            <span
              className="block font-normal text-surface reveal-load reveal-load--line"
              style={{ ["--reveal-delay" as string]: "220ms" }}
            >
              {hero.headlineLine3Accent[locale]}
            </span>
          </h1>

          <p
            className="line-clamp-2 max-w-md text-sm leading-relaxed text-on-scrim/85 reveal-load"
            style={{ ["--reveal-delay" as string]: "300ms" }}
          >
            {hero.description[locale]}
          </p>

          <div
            className="flex flex-wrap items-center gap-3 pt-1 reveal-load"
            style={{ ["--reveal-delay" as string]: "380ms" }}
          >
            <a
              href="#contact"
              onClick={() => trackEvent("main_cta_click", { location: "hero_mobile_primary" })}
              className="inline-flex min-h-11 items-center justify-center gap-2 bg-bronze px-5 py-3 text-xs font-medium text-bg transition-colors hover:bg-bronze/90"
            >
              <span>{hero.primaryCta[locale]}</span>
              <BoxIcon name={arrowName} className="h-4 w-4" />
            </a>

            <a
              href={`/${locale}/projects`}
              onClick={() => trackEvent("main_cta_click", { location: "hero_mobile_secondary" })}
              className="inline-flex min-h-11 items-center justify-center gap-2 border border-on-scrim/45 px-5 py-3 text-xs font-medium text-on-scrim transition-colors hover:bg-bg hover:text-ink"
            >
              <span>{hero.secondaryCta[locale]}</span>
            </a>
          </div>

          {/* Slide Indicators & Quick Active Project Link */}
          {slides.length > 1 && (
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-on-scrim/20 pt-4">
              <div className="flex items-center gap-2">
                {slides.map((proj, idx) => {
                  const icons = ["buildings", "compass", "shield-check", "briefcase"] as const;
                  const iconName = icons[idx % icons.length];
                  const isActive = idx === activeSlideIndex;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      aria-label={proj.sectorLabel?.[locale] || proj.categoryLabel[locale]}
                      onClick={() => {
                        setActiveSlideIndex(idx);
                        openProjects(proj.categorySlug);
                      }}
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border transition-all duration-300 ${
                        isActive
                          ? "border-bg bg-bg text-ink shadow-sm"
                          : "border-on-scrim/25 bg-on-scrim/15 text-on-scrim/85 hover:bg-on-scrim/25"
                      }`}
                    >
                      <BoxIcon name={iconName} className="h-6 w-6" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
              {activeSlide && (
                <button
                  type="button"
                  onClick={() => openProjects(activeSlide.categorySlug)}
                  className="truncate font-mono text-xs text-surface underline decoration-surface/40 underline-offset-4"
                >
                  {activeSlide.sectorLabel?.[locale] || activeSlide.categoryLabel[locale]}
                </button>
              )}
            </div>
          )}
        </div>
      </Container>

      {/* Desktop / Tablet KAZE Stage (>= sm) */}
      <Container className="relative z-10 hidden sm:block">
        <div className="relative grid gap-y-8 pt-10 pb-10 sm:gap-y-10 sm:pt-14 sm:pb-12 lg:grid-cols-12 lg:gap-8 lg:pt-16">
          {/* Main Display Headline & CTAs */}
          <div className="col-span-12 lg:col-span-8">
            <h1 className="t-display font-light tracking-[-0.03em] text-on-band">
              <span
                className="block reveal-load reveal-load--line"
                style={{ ["--reveal-delay" as string]: "0ms" }}
              >
                {hero.headlineLine1[locale]}
              </span>
              <span
                className="block reveal-load reveal-load--line"
                style={{ ["--reveal-delay" as string]: "90ms" }}
              >
                {hero.headlineLine2[locale]}
              </span>
              <span
                className="block font-normal text-surface/85 reveal-load reveal-load--line"
                style={{ ["--reveal-delay" as string]: "180ms" }}
              >
                {hero.headlineLine3Accent[locale]}
              </span>
            </h1>

            <p
              className="mt-7 max-w-xl text-base leading-relaxed text-on-band/75 sm:text-lg reveal-load"
              style={{ ["--reveal-delay" as string]: "300ms" }}
            >
              {hero.description[locale]}
            </p>

            <div
              className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-4 reveal-load"
              style={{ ["--reveal-delay" as string]: "400ms" }}
            >
              <a
                href="#contact"
                onClick={() => trackEvent("main_cta_click", { location: "hero_primary" })}
                className="group inline-flex items-center justify-center gap-2.5 bg-bronze px-4 py-3.5 text-center text-xs font-medium text-bg transition-colors duration-300 hover:bg-bronze/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze sm:px-7"
              >
                <span className="kaze-link-slide">
                  <span>{hero.primaryCta[locale]}</span>
                  <span aria-hidden="true">{hero.primaryCta[locale]}</span>
                </span>
              </a>

              <a
                href={`/${locale}/projects`}
                onClick={() => trackEvent("main_cta_click", { location: "hero_secondary" })}
                className="inline-flex items-center justify-center gap-2.5 border border-on-band/35 px-4 py-3.5 text-center text-xs font-medium text-on-band transition-colors duration-300 hover:border-bg hover:bg-bg hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface sm:px-7"
              >
                {hero.secondaryCta[locale]}
              </a>
            </div>
          </div>

          {/* Architectural Editorial Sidebar Column */}
          <div className="col-span-12 lg:col-span-3 lg:col-start-10">
            <div className="grid grid-cols-2 gap-6 border-s border-on-band/20 ps-5 sm:ps-6 lg:flex lg:h-full lg:flex-col lg:justify-between lg:gap-8 lg:ps-8">
              <div className="font-mono text-xs leading-relaxed text-on-band/65">
                <p className="text-surface">{hero.sidebarLocationLabel[locale]}</p>
                <p className="mt-2 font-sans text-sm font-medium text-on-band">
                  {hero.sidebarLocationValue[locale]}
                </p>
              </div>
              <div className="font-mono text-xs leading-relaxed text-on-band/65">
                <p className="text-surface">{hero.sidebarDisciplinesLabel[locale]}</p>
                <p className="mt-2 font-sans text-sm leading-relaxed text-on-band/90">
                  {hero.sidebarDisciplinesValue[locale]}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>

      <div className="relative z-10">
        <HeroProjectShowcase
          locale={locale}
          projects={showcaseProjects}
          activeIndex={activeSlideIndex}
          onActiveIndexChange={setActiveSlideIndex}
          onPauseChange={setShowcasePaused}
          onOpenProjects={openProjects}
        />
      </div>
    </section>
  );
}
