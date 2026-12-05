"use client";

import { useState } from "react";
import type { Locale, PrincipleItem, SectionCopy } from "@/types/cms";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface ApproachSectionProps {
  locale: Locale;
  copy: SectionCopy;
  principles: PrincipleItem[];
}

export function ApproachSection({ locale, copy, principles }: ApproachSectionProps) {
  const [activeId, setActiveId] = useState<string>(principles[0]?.id ?? "");

  return (
    <section id="philosophy" className="scroll-mt-20 bg-bg py-24 sm:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Sticky Editorial Intro */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <ScrollReveal type="line">
                <h2 className="t-section font-medium tracking-[-0.025em] text-ink">
                  {copy.approachTitle[locale]}
                </h2>
              </ScrollReveal>

              <ScrollReveal delayMs={80}>
                <p className="mt-5 max-w-sm text-base leading-relaxed text-ink-body">
                  {copy.approachDescription[locale]}
                </p>
              </ScrollReveal>

              {/* KAZE-inspired scroll-reactive architectural line & inertial rotating compass ticks */}
              <div className="mt-8 flex items-center gap-6" aria-hidden="true">
                <svg className="h-28 w-12 lg:h-[180px] lg:w-14" viewBox="-16 0 56 180" fill="none">
                  <path
                    data-gsap-philosophy-line="true"
                    d="M12,0 Q12,90 12,180"
                    stroke="#A68B68"
                    strokeWidth="1.4"
                  />
                </svg>

                <div className="relative h-16 w-16">
                  {[0, 45, 90, 135].map((angle) => (
                    <span
                      key={angle}
                      data-gsap-philosophy-block="true"
                      data-angle={angle}
                      className="absolute bottom-1/2 left-1/2 h-7 w-[1.5px] -translate-x-1/2 bg-olive/75"
                    />
                  ))}
                  <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-olive bg-surface" />
                </div>
              </div>
            </div>
          </div>

          {/* Numbered Principles List */}
          <ol className="lg:col-span-7 lg:col-start-6">
            {principles.map((item, idx) => {
              const isActive = item.id === activeId;
              const num = String(idx + 1).padStart(2, "0");
              return (
                <li
                  key={item.id}
                  data-gsap-reveal="true"
                  data-gsap-delay={idx * 70}
                  onMouseEnter={() => setActiveId(item.id)}
                  onFocus={() => setActiveId(item.id)}
                  className={`group grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 border-t border-hairline py-8 transition-colors duration-300 ${
                    idx === principles.length - 1 ? "border-b" : ""
                  } ${isActive ? "bg-bg/50 px-4 -mx-4" : ""}`}
                >
                  <span
                    className={`font-mono text-sm transition-colors ${
                      isActive ? "font-semibold text-olive" : "text-olive/70"
                    }`}
                  >
                    {num}
                  </span>
                  <h3 className="text-2xl font-medium text-ink sm:text-3xl">
                    {item.title[locale]}
                  </h3>
                  <p className="col-start-2 max-w-lg text-base leading-relaxed text-ink-body">
                    {item.description[locale]}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}
