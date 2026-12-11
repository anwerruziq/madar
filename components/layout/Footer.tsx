"use client";

import { useState } from "react";
import Image from "next/image";
import type { Locale, SiteData } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { trackEvent } from "@/lib/analytics";
import { Container } from "@/components/ui/Container";
import { MapModal } from "@/components/ui/MapModal";
import { MadarecMark } from "@/components/layout/Header";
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
    { id: "philosophy", label: data.sectionCopy.approachEyebrow[locale] },
    { id: "insights", label: ui.nav.insights },
    { id: "contact", label: ui.nav.contact },
  ];

  return (
    <footer className="border-t border-on-band/20 text-on-band relative overflow-hidden">
      {/* Architectural Background Image with Dark Overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/image/31.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[58%_center] sm:object-[52%_center] lg:object-center"
          priority
        />
        <div className="absolute inset-0 bg-[#343A3C]/20" />
      </div>

      <Container className="relative z-10">
        {/* Minimal Three-Column Footer */}
        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
          {/* Column 1: Logo, Short Description, Office Location */}
          <div data-gsap-reveal="true">
            <a href="#home" className="inline-flex items-center gap-3 text-on-band">
              <MadarecMark className="h-14 w-auto" />
            </a>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-on-band/80">
              {data.sectionCopy.footerTagline[locale]}
            </p>
            <button
              type="button"
              onClick={() => setMapOpen(true)}
              className="mt-5 inline-flex items-center gap-2 font-mono text-xs text-on-band/60 transition-colors hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
            >
              <BoxIcon name="map" className="h-4 w-4 shrink-0 text-olive" />
              <span>{data.contact.address[locale]}</span>
            </button>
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
                    className="group inline-flex text-on-band/80 transition-colors hover:text-on-band"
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
            <ul className="mt-5 space-y-3.5 text-base text-on-band/80">
              <li>
                <a
                  href={`mailto:${data.contact.email}`}
                  dir="ltr"
                  onClick={() => trackEvent("email_click", { location: "footer" })}
                  className="inline-flex items-center gap-3 transition-colors hover:text-on-band"
                >
                  <BoxIcon name="envelope" className="h-5 w-5 text-on-band" />
                  <span>{data.contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${cleanPhone}`}
                  dir="ltr"
                  onClick={() => trackEvent("phone_click", { location: "footer" })}
                  className="inline-flex items-center gap-3 transition-colors hover:text-on-band"
                >
                  <BoxIcon name="phone" className="h-5 w-5 text-on-band" />
                  <span>{data.contact.phone}</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setMapOpen(true)}
                  className="inline-flex items-center gap-3 text-start transition-colors hover:text-on-band focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
                >
                  <BoxIcon name="map" className="h-5 w-5 shrink-0 text-on-band" />
                  <span>{data.contact.address[locale]}</span>
                </button>
              </li>
              {/* Large Boxicons Social Media Icons (only render icons with valid links) */}
              {(cleanWa ||
                data.contact.socialLinks.linkedin ||
                data.contact.socialLinks.instagram ||
                data.contact.socialLinks.x) && (
                <li className="flex flex-wrap items-center gap-4 pt-4">
                  {cleanWa && (
                    <a
                      href={`https://wa.me/${cleanWa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp"
                      onClick={() => trackEvent("whatsapp_click", { location: "footer_social" })}
                      className="inline-flex items-center justify-center p-1 text-on-band transition-colors hover:text-olive"
                    >
                      <BoxIcon name="whatsapp" className="h-7 w-7" />
                    </a>
                  )}
                  {data.contact.socialLinks.linkedin && (
                    <a
                      href={data.contact.socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="inline-flex items-center justify-center p-1 text-on-band transition-colors hover:text-olive"
                    >
                      <BoxIcon name="linkedin" className="h-7 w-7" />
                    </a>
                  )}
                  {data.contact.socialLinks.instagram && (
                    <a
                      href={data.contact.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="inline-flex items-center justify-center p-1 text-on-band transition-colors hover:text-olive"
                    >
                      <BoxIcon name="instagram" className="h-7 w-7" />
                    </a>
                  )}
                  {data.contact.socialLinks.x && (
                    <a
                      href={data.contact.socialLinks.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="X"
                      className="inline-flex items-center justify-center p-1 text-on-band transition-colors hover:text-olive"
                    >
                      <BoxIcon name="twitter-x" className="h-7 w-7" />
                    </a>
                  )}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-on-band/20 py-6 text-xs text-on-band/60 sm:flex-row sm:items-center">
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
