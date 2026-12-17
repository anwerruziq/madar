"use client";

import { useState } from "react";
import Image from "next/image";
import type { Locale, PartnerItem, SectionCopy } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { Container } from "@/components/ui/Container";

interface PartnersSectionProps {
  locale: Locale;
  copy: SectionCopy;
  partners: PartnerItem[];
}

const FALLBACK_PARTNER_LOGO = "/images/madar-logo.webp";

/**
 * Renders a partner logo and falls back to the MADAREC mark if the stored
 * image is missing or fails to load, so a single broken path can never show
 * a broken image on the public site.
 */
function PartnerLogo({ src, alt }: { src: string; alt: string }) {
  const [current, setCurrent] = useState(src);
  const [prevSrc, setPrevSrc] = useState(src);

  // Reset the resolved source when the underlying logo changes.
  if (src !== prevSrc) {
    setPrevSrc(src);
    setCurrent(src);
  }

  return (
    <Image
      src={current}
      alt={alt}
      fill
      loading="lazy"
      unoptimized
      sizes="192px"
      className="object-contain"
      onError={() => {
        if (current !== FALLBACK_PARTNER_LOGO) setCurrent(FALLBACK_PARTNER_LOGO);
      }}
    />
  );
}

export function PartnersSection({ locale, partners }: PartnersSectionProps) {
  const ui = getUi(locale);
  const visiblePartners = partners.filter((p) => p.visible !== false);
  if (visiblePartners.length === 0) return null;

  const hasOnlyPlaceholders = visiblePartners.every((p) => p.isPlaceholder && !p.logoUrl);

  // Split partners into two distinct non-overlapping groups for the two opposite-scrolling rows
  const mid = Math.ceil(visiblePartners.length / 2);
  const topPartners = visiblePartners.slice(0, mid);
  const bottomPartners =
    visiblePartners.length > 1 ? visiblePartners.slice(mid) : visiblePartners;

  const buildSequence = (list: PartnerItem[]) => {
    const repeatFactor = list.length < 8 ? Math.ceil(10 / list.length) : 1;
    return Array.from({ length: repeatFactor }, () => list).flat();
  };

  const topSequence = buildSequence(topPartners);
  const bottomSequence = buildSequence(bottomPartners);

  const renderTile = (partner: PartnerItem, keySuffix: string, isDuplicate = false) => (
    <li
      key={`${partner.id}-${keySuffix}`}
      aria-hidden={isDuplicate ? "true" : undefined}
      className="client-tile mx-2.5 flex h-24 w-48 shrink-0 items-center justify-center border border-hairline bg-surface-soft p-3.5 transition-colors hover:border-olive sm:h-28 sm:w-56 sm:p-4"
    >
      {partner.logoUrl ? (
        <div className="relative flex h-20 w-44 items-center justify-center overflow-hidden bg-surface-soft p-3 sm:h-24 sm:w-52 sm:p-3.5">
          <PartnerLogo src={partner.logoUrl} alt={isDuplicate ? "" : partner.name[locale]} />
        </div>
      ) : (
        <span className="font-mono text-sm font-medium text-muted">{partner.name[locale]}</span>
      )}
    </li>
  );

  return (
    <section
      id="partners"
      className="scroll-mt-20 overflow-hidden border-y border-hairline bg-section-about-bg py-14 sm:py-16"
    >
      <Container>
        <div className="mb-10 flex flex-col items-center justify-center gap-2 text-center">
          <h2 className="t-section font-semibold tracking-[-0.02em] text-bronze">
            {locale === "ar" ? "شركاؤنا" : "Our Partners"}
          </h2>
          {hasOnlyPlaceholders && (
            <p className="text-xs text-muted">{ui.partners.placeholderNote}</p>
          )}
        </div>
      </Container>

      <div className="marquee relative space-y-4" dir="ltr">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-0 z-10 w-16 bg-gradient-to-r from-surface to-transparent sm:w-28"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 end-0 z-10 w-16 bg-gradient-to-l from-surface to-transparent sm:w-28"
        />

        {/* Top Marquee Row */}
        <ul className="marquee-track" style={{ animationDuration: "45s" }}>
          {topSequence.map((p, idx) => renderTile(p, `top-a-${idx}`, idx >= topPartners.length))}
          {topSequence.map((p, idx) => renderTile(p, `top-b-${idx}`, true))}
        </ul>

        {/* Bottom Marquee Row (Opposite Direction, Distinct Logos) */}
        <ul className="marquee-track-reverse" style={{ animationDuration: "45s" }}>
          {bottomSequence.map((p, idx) =>
            renderTile(p, `bot-a-${idx}`, idx >= bottomPartners.length)
          )}
          {bottomSequence.map((p, idx) => renderTile(p, `bot-b-${idx}`, true))}
        </ul>
      </div>
    </section>
  );
}
