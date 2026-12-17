import Image from "next/image";
import { BoxIcon } from "@/components/ui/BoxIcon";
import type { Locale, SectionCopy, TeamMember } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface TeamSectionProps {
  locale: Locale;
  copy: SectionCopy;
  team: TeamMember[];
}

export function TeamSection({ locale, copy, team }: TeamSectionProps) {
  const ui = getUi(locale);
  const visibleMembers = team.filter((m) => m.visible !== false);

  return (
    <section id="team" className="scroll-mt-20 bg-section-services-bg py-20 sm:py-28">
      <Container>
        <div className="max-w-3xl">
          <SectionHeading
            index="06"
            eyebrow={copy.teamEyebrow[locale]}
            title={locale === "ar" ? "فريقنا الهندسي" : "Our Team"}
            description={copy.teamDescription[locale]}
          />
        </div>

        <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {visibleMembers.map((member, idx) => (
            <ScrollReveal key={member.id} delayMs={idx * 70}>
              <article className="group transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:hover:-translate-y-1">
                <div
                  data-gsap-image="true"
                  className="relative aspect-[4/5] overflow-hidden border border-hairline bg-surface"
                >
                  {member.imageUrl ? (
                    <Image
                      src={member.imageUrl}
                      alt={member.name[locale]}
                      fill
                      sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw"
                      className="object-cover transition-all duration-700 md:grayscale md:group-hover:scale-[1.04] md:group-hover:grayscale-0"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-muted">
                      <BoxIcon
                        name="user"
                        className="h-12 w-12 text-olive/70"
                      />
                      <span className="font-mono text-[0.7rem] text-muted">
                        {ui.team.placeholderBadge}
                      </span>
                    </div>
                  )}
                </div>

                <h3 className="t-card-title mt-5 text-ink transition-colors duration-300 group-hover:text-olive">
                  {member.name[locale]}
                </h3>
                <p className="mt-1 font-mono text-xs text-olive">
                  {member.position[locale]}
                </p>
                {member.bio[locale] && (
                  <p className="mt-3 text-sm leading-relaxed text-ink-body">
                    {member.bio[locale]}
                  </p>
                )}
              </article>
            </ScrollReveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
