"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale, SectionCopy, StatItem } from "@/types/cms";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface StatsSectionProps {
  locale: Locale;
  copy: SectionCopy;
  stats: StatItem[];
}

function AnimatedStatValue({
  stat,
  locale,
  inView,
  runId,
  reducedMotion,
}: {
  stat: StatItem;
  locale: Locale;
  inView: boolean;
  runId: number;
  reducedMotion: boolean;
}) {
  const [display, setDisplay] = useState<number>(0);
  const target = stat.numericValue;

  useEffect(() => {
    if (target === null || target === undefined) return;
    if (!inView) {
      setDisplay(0);
      return;
    }
    if (reducedMotion) {
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const duration = 850;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = Number.isInteger(target)
        ? Math.round(eased * target)
        : Number((eased * target).toFixed(1));
      setDisplay(nextVal);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, runId, reducedMotion, target]);

  if (target === null || target === undefined) {
    return (
      <span className="font-mono text-2xl font-light tracking-[-0.02em] text-on-band sm:text-3xl">
        {stat.placeholderDisplay[locale]}
      </span>
    );
  }

  return (
    <span className="font-mono text-3xl font-medium leading-none tracking-[-0.02em] text-on-band sm:text-4xl lg:text-[2.65rem]" dir="ltr">
      {display}
      {stat.suffix && <span className="text-olive">{stat.suffix}</span>}
    </span>
  );
}

export function StatsSection({ locale, copy, stats }: StatsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [hasEntered, setHasEntered] = useState(false);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setHasEntered(true);
      setRunId(1);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasEntered(true);
            setRunId((n) => n + 1);
          } else {
            setHasEntered(false);
          }
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="stats" ref={sectionRef} className="scroll-mt-20 border-t border-on-band/15 bg-band text-on-band">
      <Container>
        <div className="grid lg:grid-cols-12">
          {/* KAZE 50/50 Stone Impact Panel */}
          <div className="flex flex-col justify-center bg-surface p-8 text-ink sm:p-12 lg:col-span-4 lg:py-24">
            <h2 className="t-section font-medium tracking-[-0.025em] text-ink">
              {copy.statsEyebrow[locale]}
            </h2>
          </div>

          {/* Oversized Italiana / Editorial Counting Grid */}
          <dl className="grid grid-cols-2 gap-x-8 gap-y-12 py-16 sm:py-20 lg:col-span-8 lg:grid-cols-4 lg:py-24 lg:ps-12">
            {stats.map((stat, idx) => (
              <div key={stat.id} data-gsap-reveal="true" data-gsap-delay={idx * 65}>
                <dt className="font-kaze">
                  <AnimatedStatValue
                    stat={stat}
                    locale={locale}
                    inView={hasEntered}
                    runId={runId}
                    reducedMotion={reduced}
                  />
                </dt>
                <dd className="mt-4 pt-4 text-xs leading-relaxed text-on-band/75 sm:text-sm">
                  <span
                    aria-hidden="true"
                    data-gsap-rule="true"
                    className="mb-4 block h-px bg-on-band/25"
                  />
                  {stat.label[locale]}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
