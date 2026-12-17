"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { Locale } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { trackEvent } from "@/lib/analytics";
import { Container } from "@/components/ui/Container";
import { BoxIcon } from "@/components/ui/BoxIcon";

interface HeaderProps {
  locale: Locale;
}

export function MadarecMark({ className = "h-11 w-auto" }: { className?: string }) {
  return (
    <Image
      src="/images/madar-logo.webp"
      alt="المدار للاستشارات الهندسية | MADAR Engineering Consultancy"
      width={600}
      height={248}
      priority
      className={`object-contain ${className}`}
    />
  );
}

export const MadarecLogo = MadarecMark;

const OBSERVED_SECTION_IDS = [
  "home",
  "projects",
  "about",
  "services",
  "philosophy",
  "partners",
  "insights",
  "contact",
] as const;

export function Header({ locale }: HeaderProps) {
  const ui = getUi(locale);
  const pathname = usePathname();
  const projectsHref = `/${locale}/projects`;
  const isProjectsPage = pathname === projectsHref;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(
    isProjectsPage ? "projects" : "home"
  );

  const otherLocale: Locale = locale === "ar" ? "en" : "ar";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Track active section via IntersectionObserver
  useEffect(() => {
    if (isProjectsPage) {
      setActiveSection("projects");
      return;
    }
    if (typeof IntersectionObserver === "undefined") return;
    const elements = OBSERVED_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.05, 0.25, 0.5] }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [isProjectsPage]);

  // Lock background scroll & handle Escape key when mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const navItems = [
    { id: "home", label: ui.nav.home },
    { id: "about", label: ui.nav.about },
    { id: "services", label: ui.nav.services },
    { id: "projects", label: ui.nav.projects },
    { id: "philosophy", label: ui.nav.insights },
    { id: "contact", label: ui.nav.contact },
  ];

  const isNavItemActive = (id: string) =>
    activeSection === id;

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    document.body.style.overflow = "";
    if (isProjectsPage) {
      window.location.href = `/${locale}#${id}`;
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      window.history.replaceState(null, "", `#${id}`);
      setActiveSection(id);
    }
  };

  const sectionHash = activeSection && activeSection !== "home" ? `#${activeSection}` : "";
  const languageHref = isProjectsPage
    ? `/${otherLocale}/projects`
    : `/${otherLocale}${sectionHash}`;
  const isRtl = locale === "ar";
  const drawerArrow = isRtl ? "arrow-left" : "arrow-right";

  return (
    <>
      <header
        className={`sticky top-0 z-[70] border-b transition-all duration-300 ${
          scrolled
            ? "border-hairline bg-bg/92 backdrop-blur-md"
            : "border-hairline/75 bg-bg/85 backdrop-blur-sm"
        }`}
      >
        <Container>
          <nav aria-label={ui.brandArabic} className="flex h-16 items-center justify-between gap-2 sm:h-20 sm:gap-4">
            {/* Brand Logo */}
            <a
              href={`/${locale}#home`}
              onClick={(e) => {
                if (!isProjectsPage) {
                  e.preventDefault();
                  scrollToSection("home");
                }
              }}
              aria-label={ui.brandArabic}
              className="flex shrink-0 items-center gap-2 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
            >
              <MadarecMark className="h-12 w-auto sm:h-14 lg:h-16" />
              <span className="hidden overflow-hidden border-s border-hairline ps-2.5 sm:inline-block">
                <span className="brand-sub-emerge inline-block text-xs font-medium text-ink-body sm:text-sm">
                  {ui.brandSub}
                </span>
              </span>
            </a>

            {/* Centered Desktop Navigation */}
            <ul className="hidden items-center gap-6 text-sm font-medium lg:flex lg:text-[0.9375rem] xl:gap-8">
              {navItems.map((item) => {
                const active = isNavItemActive(item.id);
                return (
                  <li key={item.id}>
                    <a
                      href={item.id === "projects" ? projectsHref : `#${item.id}`}
                      onClick={(e) => {
                        if (item.id === "projects") {
                          setMobileOpen(false);
                          return;
                        }
                        e.preventDefault();
                        scrollToSection(item.id);
                      }}
                      className={`relative py-2 transition-colors duration-200 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive ${
                        active ? "font-semibold text-ink" : "text-muted"
                      }`}
                    >
                      {item.label}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0 h-px origin-center bg-olive transition-transform duration-300 ${
                          active ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </a>
                  </li>
                );
              })}
            </ul>

            {/* End Actions: Minimal Globe Language Icon + CTA + Staggered Borderless Hamburger */}
            <div className="flex items-center gap-3 sm:gap-4">
              <Link
                href={languageHref}
                hrefLang={otherLocale}
                lang={otherLocale}
                aria-label={ui.nav.switchLanguageLabel}
                title={ui.nav.switchLanguageLabel}
                className="inline-flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
              >
                <BoxIcon name="globe" className="h-6 w-6" />
              </Link>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  trackEvent("main_cta_click", { location: "header" });
                  scrollToSection("contact");
                }}
                className="hidden items-center justify-center bg-ink px-4 py-2 text-xs font-medium text-bg transition-colors duration-300 hover:bg-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive sm:inline-flex"
              >
                {ui.nav.startProject}
              </a>

              <button
                type="button"
                aria-controls="mobile-navigation"
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? ui.nav.closeMenu : ui.nav.openMenu}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center text-ink transition-colors hover:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink lg:hidden"
              >
                <span aria-hidden="true" className="relative flex h-4 w-6 flex-col justify-between items-end">
                  <span
                    className={`block h-[1.5px] bg-current transition-all duration-300 ${
                      mobileOpen ? "w-6 translate-y-[7px] rotate-45" : "w-6"
                    }`}
                  />
                  <span
                    className={`block h-[1.5px] bg-current transition-all duration-200 ${
                      mobileOpen ? "w-0 opacity-0" : "w-4 opacity-100"
                    }`}
                  />
                  <span
                    className={`block h-[1.5px] bg-current transition-all duration-300 ${
                      mobileOpen ? "w-6 -translate-y-[7px] -rotate-45" : "w-5"
                    }`}
                  />
                </span>
              </button>
            </div>
          </nav>
        </Container>
      </header>

      {/* Mobile Navigation Overlay Backdrop (< lg only) */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-[55] bg-scrim/55 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Mobile Slide-In Drawer: Right in Arabic (RTL), Left in English (LTR) */}
      <aside
        id="mobile-navigation"
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen ? true : undefined}
        aria-label={ui.nav.menuTitle}
        aria-hidden={!mobileOpen}
        className={`fixed inset-x-4 top-24 z-[60] mx-auto flex max-h-[72dvh] w-auto max-w-md flex-col rounded-2xl border border-hairline bg-bg/95 text-ink shadow-[0_20px_50px_rgba(183,165,142,0.18)] backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          mobileOpen
            ? "visible translate-y-0 scale-100 opacity-100 pointer-events-auto"
            : "invisible -translate-y-4 scale-95 opacity-0 pointer-events-none"
        }`}
      >
        {/* Drawer Header Bar */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-hairline px-6">
          <a
            href={`/${locale}#home`}
            tabIndex={mobileOpen ? 0 : -1}
            onClick={(e) => {
              if (!isProjectsPage) {
                e.preventDefault();
                scrollToSection("home");
              }
            }}
            aria-label={ui.brandArabic}
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
          >
            <MadarecMark className="h-10 w-auto" />
          </a>

          <button
            type="button"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={() => setMobileOpen(false)}
            aria-label={ui.nav.closeMenu}
            className="inline-flex h-10 w-10 items-center justify-center border border-hairline bg-bg text-ink transition-colors hover:border-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
          >
            <BoxIcon name="x" className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Navigation Links */}
        <nav aria-label={ui.nav.menuTitle} className="flex-1 overflow-y-auto px-5 py-6">
          <p className="mb-3 px-2 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-olive">
            {ui.nav.menuTitle}
          </p>
          <ul className="space-y-1">
            {navItems.map((item, idx) => {
              const active = isNavItemActive(item.id);
              const num = String(idx + 1).padStart(2, "0");
              return (
                <li
                  key={item.id}
                  style={{ transitionDelay: mobileOpen ? `${idx * 45}ms` : "0ms" }}
                  className={`transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileOpen
                      ? "translate-y-0 opacity-100"
                      : "translate-y-3 opacity-0"
                  }`}
                >
                  <a
                    href={item.id === "projects" ? projectsHref : `#${item.id}`}
                    tabIndex={mobileOpen ? 0 : -1}
                    aria-current={active ? "location" : undefined}
                    onClick={(e) => {
                      if (item.id === "projects") {
                        setMobileOpen(false);
                        return;
                      }
                      e.preventDefault();
                      scrollToSection(item.id);
                    }}
                    className={`group flex items-center justify-between border-s-2 px-3.5 py-3.5 text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive ${
                      active
                        ? "border-olive bg-surface font-semibold text-ink"
                        : "border-transparent text-ink-body hover:bg-surface/60 hover:text-ink"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`font-mono text-[0.7rem] ${
                          active ? "text-olive" : "text-muted"
                        }`}
                      >
                        {num}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <BoxIcon
                      name={drawerArrow}
                      className={`h-4 w-4 transition-transform duration-200 ${
                        active
                          ? "text-olive"
                          : "text-muted/70 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Drawer Footer Actions */}
        <div className="shrink-0 space-y-3 border-t border-hairline bg-surface/60 px-6 py-5">
          <a
            href="#contact"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={(e) => {
              e.preventDefault();
              trackEvent("main_cta_click", { location: "mobile_drawer" });
              scrollToSection("contact");
            }}
            className="flex min-h-11 w-full items-center justify-center gap-2.5 bg-ink px-4 py-3 text-xs font-medium text-bg transition-colors hover:bg-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
          >
            <span>{ui.nav.startProject}</span>
            <BoxIcon name={drawerArrow} className="h-4 w-4" />
          </a>

          <Link
            href={languageHref}
            hrefLang={otherLocale}
            lang={otherLocale}
            tabIndex={mobileOpen ? 0 : -1}
            onClick={() => setMobileOpen(false)}
            aria-label={ui.nav.switchLanguageLabel}
            className="flex min-h-10 w-full items-center justify-center border border-hairline bg-bg px-4 py-2 font-mono text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
          >
            {ui.nav.switchLanguageLabel} ({ui.nav.switchLanguage})
          </Link>
        </div>
      </aside>
    </>
  );
}
