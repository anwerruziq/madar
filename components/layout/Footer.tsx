"use client";

import type { Locale, SiteData } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { trackEvent } from "@/lib/analytics";
import { Container } from "@/components/ui/Container";
import { MadarecMark } from "@/components/layout/Header";
import { BoxIcon } from "@/components/ui/BoxIcon";

interface FooterProps {
  locale: Locale;
  data: SiteData;
}

export function Footer({ locale, data }: FooterProps) {
  const ui = getUi(locale);
  const year = new Date().getFullYear().toString();
  const copyrightText = data.sectionCopy.footerCopyright[locale].replace("{year}", year);
  const cleanPhone = data.contact.phone.replace(/[^\d+]/g, "");
  const cleanWa = data.contact.whatsapp.replace(/[^\d]/g, "");

  const navLinks = [
    { id: "home", label: ui.nav.home },
    { id: "about", label: ui.nav.about },
    { id: "services", label: ui.nav.services },
    { id: "projects", label: ui.nav.projects },
    { id: "philosophy", label: data.sectionCopy.approachEyebrow[locale] },
    { id: "insights", label: ui.nav.insights },
    { id: "contact", label: ui.nav.contact },
  ];

  return (
    <footer className="border-t border-hairline bg-bg text-ink">
      <Container>
        {/* Minimal Three-Column Footer */}
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
          {/* Column 1: Logo, Short Description, Office Location */}
          <div data-gsap-reveal="true">
            <a href="#home" className="inline-flex items-center gap-3 text-ink">
              <MadarecMark className="h-14 w-auto" />
            </a>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-body">
              {data.sectionCopy.footerTagline[locale]}
            </p>
            <p className="mt-5 font-mono text-xs text-muted">
              {data.contact.address[locale]}
            </p>
          </div>

          {/* Column 2: Navigation Links to Homepage Sections */}
          <div data-gsap-reveal="true" data-gsap-delay="70">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-olive">
              {ui.footer.browse}
            </p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-1">
              {navLinks.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="group inline-flex text-ink-body transition-colors hover:text-ink"
                  >
                    <span className="kaze-link-slide">
                      <span>{item.label}</span>
                      <span aria-hidden="true">{item.label}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Email, Phone, WhatsApp, Office Location */}
          <div data-gsap-reveal="true" data-gsap-delay="140">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-olive">
              {ui.footer.contact}
            </p>
            <ul className="mt-5 space-y-3.5 text-base text-ink-body">
              <li>
                <a
                  href={`mailto:${data.contact.email}`}
                  dir="ltr"
                  onClick={() => trackEvent("email_click", { location: "footer" })}
                  className="inline-flex items-center gap-3 transition-colors hover:text-ink"
                >
                  <BoxIcon name="envelope" className="h-5 w-5 text-ink" />
                  <span>{data.contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${cleanPhone}`}
                  dir="ltr"
                  onClick={() => trackEvent("phone_click", { location: "footer" })}
                  className="inline-flex items-center gap-3 transition-colors hover:text-ink"
                >
                  <BoxIcon name="phone" className="h-5 w-5 text-ink" />
                  <span>{data.contact.phone}</span>
                </a>
              </li>
              {cleanWa && (
                <li>
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    onClick={() => trackEvent("whatsapp_click", { location: "footer" })}
                    className="inline-flex items-center gap-3 transition-colors hover:text-ink"
                  >
                    <BoxIcon name="whatsapp" className="h-5 w-5 text-ink" />
                    <span>{data.contact.whatsapp}</span>
                  </a>
                </li>
              )}
              <li>
                {data.contact.mapsUrl ? (
                  <a
                    href={data.contact.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 transition-colors hover:text-ink"
                  >
                    <BoxIcon name="map" className="h-5 w-5 shrink-0 text-ink" />
                    <span>{data.contact.address[locale]}</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-3">
                    <BoxIcon name="map" className="h-5 w-5 shrink-0 text-ink" />
                    <span>{data.contact.address[locale]}</span>
                  </span>
                )}
              </li>
              {/* Large Boxicons Social Media Icons (only render icons with valid links) */}
              {(cleanWa ||
                data.contact.socialLinks.linkedin ||
                data.contact.socialLinks.instagram ||
                data.contact.socialLinks.x) && (
                <li className="flex flex-wrap items-center gap-3 pt-4">
                  {cleanWa && (
                    <a
                      href={`https://wa.me/${cleanWa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp"
                      onClick={() => trackEvent("whatsapp_click", { location: "footer_social" })}
                      className="inline-flex h-11 w-11 items-center justify-center border border-ink/25 bg-surface/50 text-ink transition-colors hover:bg-ink hover:text-bg"
                    >
                      <BoxIcon name="whatsapp" className="h-6 w-6" />
                    </a>
                  )}
                  {data.contact.socialLinks.linkedin && (
                    <a
                      href={data.contact.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="inline-flex h-11 w-11 items-center justify-center border border-ink/25 bg-surface/50 text-ink transition-colors hover:bg-ink hover:text-bg"
                    >
                      <BoxIcon name="linkedin" className="h-6 w-6" />
                    </a>
                  )}
                  {data.contact.socialLinks.instagram && (
                    <a
                      href={data.contact.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="inline-flex h-11 w-11 items-center justify-center border border-ink/25 bg-surface/50 text-ink transition-colors hover:bg-ink hover:text-bg"
                    >
                      <BoxIcon name="instagram" className="h-6 w-6" />
                    </a>
                  )}
                  {data.contact.socialLinks.x && (
                    <a
                      href={data.contact.socialLinks.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="X"
                      className="inline-flex h-11 w-11 items-center justify-center border border-ink/25 bg-surface/50 text-ink transition-colors hover:bg-ink hover:text-bg"
                    >
                      <BoxIcon name="twitter-x" className="h-6 w-6" />
                    </a>
                  )}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-hairline py-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>{copyrightText}</p>
          <p className="font-mono text-[0.7rem]">MADAREC · ARCHITECTURE &amp; ENGINEERING</p>
        </div>
      </Container>
    </footer>
  );
}
