"use client";

import { BoxIcon } from "@/components/ui/BoxIcon";
import type { ContactInfo, Locale, SectionCopy, ServiceItem } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { trackEvent } from "@/lib/analytics";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface ContactSectionProps {
  locale: Locale;
  copy: SectionCopy;
  contact: ContactInfo;
  services?: ServiceItem[];
  preselectedService?: string;
}

export function ContactSection({ locale, copy, contact }: ContactSectionProps) {
  const ui = getUi(locale).contact;
  const cleanPhone = contact.phone.replace(/[^\d+]/g, "");
  const cleanWa = contact.whatsapp.replace(/[^\d]/g, "");

  return (
    <section id="contact" className="scroll-mt-20 border-t border-ink/15 bg-surface py-20 text-ink sm:py-28">
      <Container>
        <SectionHeading
          index="10"
          eyebrow={copy.contactEyebrow[locale]}
          title={copy.contactTitle[locale]}
          description={copy.contactDescription[locale]}
        />

        <div className="mt-14 space-y-8">
          {/* Quick Direct Contact Actions */}
          <div data-gsap-reveal="true" className="flex flex-wrap gap-3">
            <a
              href={`tel:${cleanPhone}`}
              onClick={() => trackEvent("phone_click", { location: "contact_section" })}
              className="inline-flex min-h-12 items-center justify-center gap-2.5 bg-ink px-6 py-3 text-xs font-medium text-bg transition-colors duration-300 hover:bg-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
            >
              <BoxIcon name="phone" className="h-5 w-5" />
              <span>{ui.callNow}</span>
            </a>

            {cleanWa && (
              <a
                href={`https://wa.me/${cleanWa}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("whatsapp_click", { location: "contact_section" })}
                className="inline-flex min-h-12 items-center justify-center gap-2.5 border border-ink/30 bg-surface px-6 py-3 text-xs font-medium text-ink transition-colors duration-300 hover:border-ink hover:bg-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
              >
                <BoxIcon name="whatsapp" className="h-5 w-5 text-olive" />
                <span>{ui.whatsappAction}</span>
              </a>
            )}
          </div>

          {/* Editorial Contact Details Grid */}
          <dl
            data-gsap-reveal="true"
            data-gsap-delay="80"
            className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div className="border-t border-hairline pt-4">
              <dt className="flex items-center gap-2.5 font-mono text-xs text-olive">
                <BoxIcon name="envelope" className="h-6 w-6 text-ink" />
                <span>{ui.emailLabel}</span>
              </dt>
              <dd className="mt-2.5 text-lg font-medium text-ink sm:text-xl">
                <a
                  href={`mailto:${contact.email}`}
                  dir="ltr"
                  onClick={() => trackEvent("email_click", { location: "contact_section" })}
                  className="underline decoration-hairline underline-offset-4 transition-colors hover:text-olive"
                >
                  {contact.email}
                </a>
              </dd>
            </div>

            <div className="border-t border-hairline pt-4">
              <dt className="flex items-center gap-2.5 font-mono text-xs text-olive">
                <BoxIcon name="phone" className="h-6 w-6 text-ink" />
                <span>{ui.phoneLabel}</span>
              </dt>
              <dd className="mt-2.5 text-lg font-medium text-ink sm:text-xl">
                <a
                  href={`tel:${cleanPhone}`}
                  dir="ltr"
                  onClick={() => trackEvent("phone_click", { location: "contact_section" })}
                  className="underline decoration-hairline underline-offset-4 transition-colors hover:text-olive"
                >
                  {contact.phone}
                </a>
              </dd>
            </div>

            {cleanWa && (
              <div className="border-t border-hairline pt-4">
                <dt className="flex items-center gap-2.5 font-mono text-xs text-olive">
                  <BoxIcon name="whatsapp" className="h-6 w-6 text-ink" />
                  <span>{ui.whatsappLabel}</span>
                </dt>
                <dd className="mt-2.5 text-lg font-medium text-ink sm:text-xl">
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    onClick={() => trackEvent("whatsapp_click", { location: "contact_section" })}
                    className="underline decoration-hairline underline-offset-4 transition-colors hover:text-olive"
                  >
                    {contact.whatsapp}
                  </a>
                </dd>
              </div>
            )}

            <div className="border-t border-hairline pt-4 sm:col-span-2">
              <dt className="flex items-center gap-2.5 font-mono text-xs text-olive">
                <BoxIcon name="map" className="h-6 w-6 text-ink" />
                <span>{ui.addressLabel}</span>
              </dt>
              <dd className="mt-2 text-base text-ink-body">
                <p>{contact.address[locale]}</p>
                {contact.mapsUrl && (
                  <a
                    href={contact.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block font-mono text-xs text-ink underline decoration-hairline underline-offset-4 transition-colors hover:text-olive"
                  >
                    {ui.openMaps}
                  </a>
                )}
              </dd>
            </div>

            <div className="border-t border-hairline pt-4">
              <dt className="font-mono text-xs text-olive">{ui.hoursLabel}</dt>
              <dd className="mt-2 text-sm text-ink-body">{contact.workingHours[locale]}</dd>
            </div>
          </dl>
        </div>
      </Container>
    </section>
  );
}
