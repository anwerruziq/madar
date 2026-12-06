import Image from "next/image";
import type { Locale, PartnerItem, SectionCopy } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { Container } from "@/components/ui/Container";

interface PartnersSectionProps {
  locale: Locale;
  copy: SectionCopy;
  partners: PartnerItem[];
}

export function PartnersSection({ locale, copy, partners }: PartnersSectionProps) {
  const ui = getUi(locale);
  const visiblePartners = partners.filter((p) => p.visible !== false);
  if (visiblePartners.length === 0) return null;

  const hasOnlyPlaceholders = visiblePartners.every((p) => p.isPlaceholder && !p.logoUrl);

  // Repeat items enough times inside each half-track so marquee never shows gaps on ultra-wide screens
  const repeatFactor = visiblePartners.length < 8 ? Math.ceil(12 / visiblePartners.length) : 1;
  const sequence = Array.from({ length: repeatFactor }, () => visiblePartners).flat();

  const renderTile = (partner: PartnerItem, keySuffix: string, isDuplicate = false) => (
    <li
      key={`${partner.id}-${keySuffix}`}
      aria-hidden={isDuplicate ? "true" : undefined}
      className="client-tile mx-2.5 flex h-24 w-48 shrink-0 items-center justify-center border border-hairline bg-surface-soft p-2 transition-colors hover:border-olive sm:h-28 sm:w-56"
    >
      {partner.logoUrl ? (
        <div className="relative h-20 w-44 sm:h-24 sm:w-52">
          <Image
            src={partner.logoUrl}
            alt={isDuplicate ? "" : partner.name[locale]}
            fill
            loading="eager"
            unoptimized
            sizes="208px"
            className="object-contain"
          />
        </div>
      ) : (
        <span className="font-mono text-sm font-medium text-muted">{partner.name[locale]}</span>
      )}
    </li>
  );

  return (
    <section
      id="partners"
      className="scroll-mt-20 overflow-hidden border-y border-hairline bg-surface py-14 sm:py-16"
    >
      <Container>
        <div className="mb-8 flex flex-col items-center justify-center gap-2 text-center">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            {copy.partnersEyebrow[locale]}
          </h2>
          {hasOnlyPlaceholders && (
            <p className="text-xs text-muted">{ui.partners.placeholderNote}</p>
          )}
        </div>
      </Container>

      <div className="marquee relative" dir="ltr">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-0 z-10 w-16 bg-gradient-to-r from-surface to-transparent sm:w-28"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 end-0 z-10 w-16 bg-gradient-to-l from-surface to-transparent sm:w-28"
        />

        <ul className="marquee-track" style={{ animationDuration: "46s" }}>
          {sequence.map((p, idx) => renderTile(p, `a-${idx}`, idx >= visiblePartners.length))}
          {sequence.map((p, idx) => renderTile(p, `b-${idx}`, true))}
        </ul>
      </div>
    </section>
  );
}
