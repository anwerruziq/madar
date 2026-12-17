"use client";

import { useState } from "react";
import Image from "next/image";
import type { AboutContent, Locale } from "@/types/cms";
import { NeutralImagePlaceholder } from "@/components/ui/NeutralImagePlaceholder";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface AboutSectionProps {
  locale: Locale;
  about: AboutContent;
}

export function AboutSection({ locale, about }: AboutSectionProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section id="about" className="scroll-mt-20 bg-section-about-bg py-24 text-ink sm:py-32">
      <Container>
        <SectionHeading
          index="02"
          eyebrow={about.eyebrow[locale]}
          title={locale === "ar" ? "خبرة هندسية" : "Engineering Expertise"}
        />

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Architectural Studio Photograph */}
          <ScrollReveal type="line" className="lg:col-span-6">
            <div
              data-gsap-image="true"
              className="group relative aspect-[4/3] overflow-hidden bg-bg"
            >
              {about.imageUrl ? (
                <div data-gsap-image-scrub="true" className="absolute inset-0">
                  <Image
                    src={about.imageUrl}
                    alt={about.imageAlt[locale]}
                    fill
                    loading="lazy"
                    decoding="async"
                    sizes="(min-width: 1024px) 560px, 94vw"
                    className="object-contain p-6 transition-[transform,scale] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                </div>
              ) : (
                <NeutralImagePlaceholder locale={locale} label={about.imageAlt[locale]} />
              )}
            </div>
          </ScrollReveal>

          {/* Editorial Introduction & Expandable Philosophy */}
          <div className="lg:col-span-6">
            <ScrollReveal>
              <p className="text-xl font-medium leading-[1.45] text-ink sm:text-2xl">
                {about.leadStatement[locale]}
              </p>
              <p className="mt-5 text-base leading-relaxed text-ink-body">
                {about.paragraph1[locale]}
              </p>
              <p className="mt-4 text-base leading-relaxed text-ink-body">
                {about.paragraph2[locale]}
              </p>

              {/* Expandable Detail Drawer Inline */}
              <div
                className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ${
                  expanded ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="min-h-0">
                  <p className="border-s-2 border-olive ps-4 text-sm leading-relaxed text-ink-body">
                    {about.philosophyNote[locale]}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((prev) => !prev)}
                  className="group inline-flex items-center gap-2.5 border-b border-ink/40 pb-2 font-mono text-xs text-ink transition-colors hover:border-olive hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
                >
                  <span>{about.ctaLabel[locale]}</span>
                  <span
                    aria-hidden="true"
                    className={`text-olive transition-transform duration-300 ${
                      expanded ? "rotate-90" : "dir-flip"
                    }`}
                  >
                    →
                  </span>
                </button>

                <a
                  href="#philosophy"
                  className="font-mono text-xs text-muted transition-colors hover:text-ink"
                >
                  {locale === "ar" ? "منهجيتنا الهندسية ↓" : "Our Methodology ↓"}
                </a>
              </div>
            </ScrollReveal>
          </div>
        </div>

        {/* Minimalist Highlights Strip */}
        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden border border-hairline bg-hairline sm:grid-cols-4">
          {about.highlights.map((item, idx) => (
            <div
              key={item.id}
              data-gsap-reveal="true"
              data-gsap-delay={idx * 70}
              className="flex min-h-28 flex-col justify-between bg-surface-soft p-5 sm:min-h-36 sm:p-6 lg:p-7"
            >
              <dt className="t-card-title text-bronze">{item.label[locale]}</dt>
              <dd className="mt-2 text-sm font-medium leading-relaxed text-ink sm:text-base">
                {item.value[locale]}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
