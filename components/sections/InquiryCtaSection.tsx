"use client";

import Image from "next/image";
import type { Locale, SectionCopy } from "@/types/cms";
import { trackEvent } from "@/lib/analytics";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BoxIcon } from "@/components/ui/BoxIcon";

interface InquiryCtaSectionProps {
  locale: Locale;
  copy: SectionCopy;
}

export function InquiryCtaSection({ locale, copy }: InquiryCtaSectionProps) {
  return (
    <section className="relative overflow-hidden bg-section-inquiry-bg py-24 text-ink sm:py-32">
      {copy.ctaBackgroundImage && (
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <div data-gsap-parallax="true" className="absolute -inset-y-8 inset-x-0">
            <Image
              src={copy.ctaBackgroundImage}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-15"
            />
          </div>
          <div className="absolute inset-0 bg-surface-soft/90" />
        </div>
      )}

      <Container className="relative z-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-8">
            <ScrollReveal type="line">
              <h2 className="t-display font-medium tracking-[-0.03em] text-bronze">
                {locale === "ar" ? "ابدأ مشروعك" : "Project Consultation"}
              </h2>
            </ScrollReveal>
          </div>

          <div data-gsap-reveal="true" data-gsap-delay="90" className="lg:col-span-4 lg:pb-2">
            <a
              href="#contact"
              onClick={() => trackEvent("main_cta_click", { location: "inquiry_band" })}
              className="group inline-flex min-h-11 items-center justify-center gap-2.5 bg-ink px-5 py-3 text-xs font-medium text-bg transition-colors duration-300 hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink sm:min-h-12"
            >
              <span>{copy.ctaButton[locale]}</span>
              <BoxIcon
                name={locale === "ar" ? "arrow-left" : "arrow-right"}
                className="h-4 w-4 text-bg transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
              />
            </a>

            <p className="mt-6 max-w-xs text-sm leading-relaxed text-ink/80">
              {copy.ctaDescription[locale]}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
