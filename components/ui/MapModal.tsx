"use client";

import { useEffect } from "react";
import type { Locale } from "@/types/cms";
import { BoxIcon } from "@/components/ui/BoxIcon";

interface MapModalProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  address: string;
  mapsUrl: string;
}

const EMBED_QUERY =
  "المدار للإستشارات الهندسية Madar Engineering Consultancy, Al-Ahsa Street, Al-Malaz, Riyadh 12626";

export function MapModal({ open, onClose, locale, address, mapsUrl }: MapModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isAr = locale === "ar";
  const embedSrc = `https://www.google.com/maps?q=${encodeURIComponent(EMBED_QUERY)}&hl=${locale}&z=16&output=embed`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-md transition-opacity duration-300 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? "موقع المكتب على الخريطة" : "Office Location Map"}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden border border-hairline/80 bg-bg/85 text-ink shadow-2xl backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline/70 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BoxIcon name="map" className="h-5 w-5 shrink-0 text-olive" />
            <div>
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-olive">
                {isAr ? "موقع المكتب" : "Office Location"}
              </p>
              <h3 className="text-sm font-medium text-ink sm:text-base">{address}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-ink/25 bg-surface/80 px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
              >
                <span>{isAr ? "فتح في خرائط جوجل" : "Open in Google Maps"}</span>
                <BoxIcon name="link-external" className="h-4 w-4" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isAr ? "إغلاق الخريطة" : "Close map"}
              className="inline-flex h-9 w-9 items-center justify-center border border-hairline bg-surface/70 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive"
            >
              <BoxIcon name="x" className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="relative h-[58vh] min-h-[320px] max-h-[540px] w-full bg-surface-soft/60">
          <iframe
            title={isAr ? "خريطة موقع المدار للاستشارات الهندسية" : "AL MADAR Engineering Consultancy Location"}
            src={embedSrc}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
