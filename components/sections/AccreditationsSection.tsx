import type { AccreditationItem, Locale } from "@/types/cms";
import { accreditationRegistry } from "@/lib/data/serviceCatalog";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface AccreditationsSectionProps {
  locale: Locale;
  items?: AccreditationItem[];
}

/**
 * Renders verified accreditations and strategic partnerships only.
 * Unverified entries (`verificationStatus !== "verified"` or `visible !== true`)
 * are strictly excluded from public rendering until official evidence is provided.
 */
export function AccreditationsSection({
  locale,
  items = accreditationRegistry,
}: AccreditationsSectionProps) {
  const verifiedItems = items.filter(
    (item) => item.visible === true && item.verificationStatus === "verified"
  );

  if (verifiedItems.length === 0) {
    return null;
  }

  return (
    <section id="accreditations" className="scroll-mt-20 border-t border-hairline bg-accent-secondary-tint py-20 text-ink sm:py-28">
      <Container>
        <SectionHeading
          index="08"
          eyebrow={
            locale === "ar"
              ? "الاعتمادات والشراكات الاستراتيجية"
              : "Accreditations & Strategic Partnerships"
          }
          title={
            locale === "ar"
              ? "الاعتمادات المهنية والتحالفات الاستراتيجية"
              : "Professional Accreditations & Strategic Alliances"
          }
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {verifiedItems.map((item, idx) => (
            <ScrollReveal key={item.id} delayMs={(idx % 3) * 60}>
              <div className="border border-hairline bg-surface-soft p-6">
                <h3 className="text-lg font-medium text-ink">{item.title[locale]}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-body">
                  {item.description[locale]}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
