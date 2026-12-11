"use client";

import { useState } from "react";
import Image from "next/image";
import type { Locale, SiteData } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { trackEvent } from "@/lib/analytics";
import { Container } from "@/components/ui/Container";
import { MapModal } from "@/components/ui/MapModal";
import { BoxIcon } from "@/components/ui/BoxIcon";

interface FooterProps {
  locale: Locale;
  data: SiteData;
}

export function Footer({ locale, data }: FooterProps) {
  const ui = getUi(locale);
  const [mapOpen, setMapOpen] = useState(false);
  const year = new Date().getFullYear().toString();
  const copyrightText = data.sectionCopy.footerCopyright[locale].replace("{year}", year);
  const cleanPhone = data.contact.phone.replace(/[^\d+]/g, "");
  const cleanWa = data.contact.whatsapp.replace(/[^\d]/g, "");

  const navLinks = [
    { id: "home", label: ui.nav.home },
    { id: "about", label: ui.nav.about },
    { id: "services", label: ui.nav.services },
    { id: "projects", label: ui.nav.projects },
    { id: "philosophy", label: ui.nav.insights },
    { id: "contact", label: ui.nav.contact },
  ];

  return (
    <footer
      className="relative overflow-hidden border-t border-on-band/20 bg-cover bg-center text-on-band"
      style={{ backgroundImage: "url('/image/2.webp')" }}
    >
      {/* Charcoal Semi-Transparent Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[#343A3C]/80 backdrop-blur-[1.5px]"
      />

      <Container className="relative z-10">
        {/* Compact Three-Column Footer */}
        <div className="grid gap-10 py-12 md:grid-cols-12 md:gap-8 lg:gap-12 lg:py-14">
          {/* Brand */}
          <div data-gsap-reveal="true" className="md:col-span-5 lg:col-span-5">
            <a href="#home" className="inline-flex items-center" aria-label="MADAREC">
              <Image
                src="/images/footer-logo.png"
                alt="MADAREC Engineering Consultancy"
                width={300}
                height={126}
                priority
                className="h-14 w-auto max-w-[280px] object-contain sm:h-16 sm:max-w-[300px]"
              />
            </a>
            <p className="mt-4 max-w-md text-sm leading-[1.8] text-on-band/75">
              {data.sectionCopy.footerTagline[locale]}
            </p>
          </div>

          {/* Navigation */}
          <div
            data-gsap-reveal="true"
            data-gsap-delay="70"
            className="md:col-span-3 lg:col-span-3 md:border-s md:border-on-band/15 md:ps-8"
          >
            <p className="font-mono text-xs text-olive">{ui.footer.browse}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 text-sm sm:grid-cols-1">
              {navLinks.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="group inline-flex text-on-band/75 transition-colors hover:text-on-band"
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

          {/* Contact */}
          <div
            data-gsap-reveal="true"
            data-gsap-delay="140"
            className="md:col-span-4 lg:col-span-4 md:border-s md:border-on-band/15 md:ps-8"
          >
            <p className="font-mono text-xs text-olive">{ui.footer.contact}</p>
            <ul className="mt-4 space-y-3 text-sm text-on-band/80">
              <li>
                <a
                  href={`mailto:${data.contact.email}`}
                  dir="ltr"
                  onClick={() => trackEvent("email_click", { location: "footer" })}
                  className="inline-flex items-center gap-3 transition-colors hover:text-on-band"
                >
                  <BoxIcon name="envelope" className="h-4 w-4 shrink-0 text-on-band/65" />
                  <span className="break-all">{data.contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${cleanPhone}`}
                  dir="ltr"
                  onClick={() => trackEvent("phone_click", { location: "footer" })}
                  className="inline-flex items-center gap-3 transition-colors hover:text-on-band"
                >
                  <BoxIcon name="phone" className="h-4 w-4 shrink-0 text-on-band/65" />
                  <span>{data.contact.phone}</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setMapOpen(true)}
                  className="inline-flex items-start gap-3 text-start transition-colors hover:text-on-band focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
                >
                  <BoxIcon name="map" className="mt-0.5 h-4 w-4 shrink-0 text-on-band/65" />
                  <span className="leading-[1.7]">{data.contact.address[locale]}</span>
                </button>
              </li>
              {/* Compact Social Media Icons */}
              {(cleanWa ||
                data.contact.socialLinks.linkedin ||
                data.contact.socialLinks.instagram ||
                data.contact.socialLinks.x) && (
                <li className="flex flex-wrap items-center gap-3 pt-2">
                  {cleanWa && (
                    <a
                      href={`https://wa.me/${cleanWa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp"
                      onClick={() => trackEvent("whatsapp_click", { location: "footer_social" })}
                      className="inline-flex h-9 w-9 items-center justify-center border border-on-band/20 text-on-band transition-colors hover:border-olive hover:text-olive"
                    >
                      <BoxIcon name="whatsapp" className="h-5 w-5" />
                    </a>
                  )}
                  {data.contact.socialLinks.linkedin && (
                    <a
                      href={data.contact.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="inline-flex h-9 w-9 items-center justify-center border border-on-band/20 text-on-band transition-colors hover:border-olive hover:text-olive"
                    >
                      <BoxIcon name="linkedin" className="h-5 w-5" />
                    </a>
                  )}
                  {data.contact.socialLinks.instagram && (
                    <a
                      href={data.contact.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="inline-flex h-9 w-9 items-center justify-center border border-on-band/20 text-on-band transition-colors hover:border-olive hover:text-olive"
                    >
                      <BoxIcon name="instagram" className="h-5 w-5" />
                    </a>
                  )}
                  {data.contact.socialLinks.x && (
                    <a
                      href={data.contact.socialLinks.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="X"
                      className="inline-flex h-9 w-9 items-center justify-center border border-on-band/20 text-on-band transition-colors hover:border-olive hover:text-olive"
                    >
                      <BoxIcon name="twitter-x" className="h-5 w-5" />
                    </a>
                  )}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-on-band/20 py-5 text-xs text-on-band/60 sm:flex-row sm:items-center">
          <p>{copyrightText}</p>
          <p className="font-mono text-[0.7rem]">MADAREC · ARCHITECTURE &amp; ENGINEERING</p>
        </div>
      </Container>
      <MapModal
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        locale={locale}
        address={data.contact.address[locale]}
        mapsUrl={data.contact.mapsUrl}
      />
    </footer>
  );
}
