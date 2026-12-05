"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { BoxIcon } from "@/components/ui/BoxIcon";
import type { Locale } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";

interface LightboxGalleryProps {
  images: string[];
  title: string;
  locale: Locale;
}

export function LightboxGallery({ images, title, locale }: LightboxGalleryProps) {
  const ui = getUi(locale).projects;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const validImages = images.filter(Boolean);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null
            ? 0
            : locale === "ar"
            ? (prev - 1 + validImages.length) % validImages.length
            : (prev + 1) % validImages.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null
            ? 0
            : locale === "ar"
            ? (prev + 1) % validImages.length
            : (prev - 1 + validImages.length) % validImages.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, locale, validImages.length]);

  if (validImages.length === 0) return null;

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2">
        {validImages.map((src, idx) => (
          <button
            key={`${src}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`${ui.zoomImage}: ${title} (${idx + 1})`}
            className={`group relative block w-full cursor-zoom-in overflow-hidden bg-surface ${
              idx === 0 ? "aspect-[16/9] sm:col-span-2" : "aspect-[4/3]"
            }`}
          >
            <Image
              src={src}
              alt={`${title} — ${idx + 1}`}
              fill
              sizes={idx === 0 ? "(min-width: 1200px) 1136px, 94vw" : "(min-width: 1200px) 552px, 46vw"}
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-scrim/0 transition-colors duration-300 group-hover:bg-scrim/10"
            />
          </button>
        ))}
      </div>

      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/92 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label={ui.closeLightbox}
            className="absolute end-5 top-5 z-10 inline-flex h-11 w-11 items-center justify-center border border-on-scrim/30 text-on-scrim transition-colors hover:border-on-scrim hover:bg-on-scrim/10"
          >
            <BoxIcon name="x" className="h-5 w-5" />
          </button>

          {validImages.length > 1 && (
            <>
              <button
                type="button"
                aria-label={ui.prevImage}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) =>
                    prev === null ? 0 : (prev - 1 + validImages.length) % validImages.length
                  );
                }}
                className="absolute start-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-on-scrim/30 bg-scrim/50 text-on-scrim transition-colors hover:border-on-scrim"
              >
                <BoxIcon name={locale === "ar" ? "chevron-right" : "chevron-left"} className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label={ui.nextImage}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % validImages.length));
                }}
                className="absolute end-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-on-scrim/30 bg-scrim/50 text-on-scrim transition-colors hover:border-on-scrim"
              >
                <BoxIcon name={locale === "ar" ? "chevron-left" : "chevron-right"} className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="relative h-[78vh] w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={validImages[activeIndex]}
              alt={`${title} — ${activeIndex + 1}`}
              fill
              sizes="95vw"
              className="object-contain"
              priority
            />
            <div className="absolute inset-x-0 -bottom-8 text-center font-mono text-xs text-on-scrim/70">
              {activeIndex + 1} / {validImages.length}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
