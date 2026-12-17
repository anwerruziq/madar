"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function CountUpNumber({
  value,
  durationMs = 750,
}: {
  value: number;
  durationMs?: number;
}) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState<number>(reduced ? value : 0);
  const elRef = useRef<HTMLSpanElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }

    const startAnimation = () => {
      if (animatedRef.current) {
        setDisplay(value);
        return;
      }
      animatedRef.current = true;
      const start = performance.now();
      let raf = 0;

      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(eased * value));
        if (progress < 1) {
          raf = requestAnimationFrame(tick);
        }
      };

      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    };

    const el = elRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return startAnimation();
    }

    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          cleanup = startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cleanup?.();
    };
  }, [value, durationMs, reduced]);

  return (
    <span ref={elRef} className="tabular-nums">
      {display.toLocaleString("en-US")}
    </span>
  );
}

export function FadeRise({
  children,
  delayMs = 0,
  className = "",
}: {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(reduced);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      style={reduced ? undefined : { transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-2.5 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export interface ChartPoint {
  label: string;
  value: number;
}

export function AnimatedBarChart({
  data,
  emptyLabel,
}: {
  data: ChartPoint[];
  emptyLabel: string;
}) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(reduced);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (reduced) return;
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, [reduced, data]);

  const max = Math.max(1, ...data.map((d) => d.value));
  const hasAnyValue = data.some((d) => d.value > 0);

  if (!hasAnyValue) {
    return (
      <div className="flex h-44 flex-col items-center justify-center border border-dashed border-hairline bg-bg/50 px-4 text-center">
        <div className="flex items-end gap-2 opacity-25" aria-hidden="true">
          <span className="h-6 w-3 bg-olive" />
          <span className="h-11 w-3 bg-olive" />
          <span className="h-8 w-3 bg-olive" />
          <span className="h-14 w-3 bg-olive" />
          <span className="h-9 w-3 bg-olive" />
        </div>
        <p className="mt-3 font-mono text-xs text-muted">{emptyLabel}</p>
      </div>
    );
  }

  return (
    <div className="relative grid min-w-0 grid-cols-[repeat(auto-fit,minmax(2rem,1fr))] items-end gap-x-2 gap-y-3 pt-4">
      {activeIndex !== null && data[activeIndex] && (
        <span className="pointer-events-none absolute left-1/2 top-0 z-10 max-w-[calc(100%-1rem)] -translate-x-1/2 rounded bg-ink px-2 py-1 text-center font-mono text-[0.68rem] text-white shadow-lg">
          {data[activeIndex].label}: {data[activeIndex].value}
        </span>
      )}
      {data.map((pt, idx) => {
        const pct = Math.max(8, Math.round((pt.value / max) * 100));
        const active = activeIndex === idx;
        return (
          <div key={`${pt.label}-${idx}`} className="group relative flex min-w-0 flex-col items-center gap-2">
            <div className="flex h-28 w-full items-end justify-center bg-bg/60 px-1">
              <div
                role="img"
                tabIndex={0}
                aria-label={`${pt.label}: ${pt.value}`}
                onPointerEnter={() => setActiveIndex(idx)}
                onPointerLeave={(event) => {
                  if (event.pointerType !== "touch") setActiveIndex(null);
                }}
                onFocus={() => setActiveIndex(idx)}
                onBlur={() => setActiveIndex(null)}
                onClick={() => setActiveIndex(active ? null : idx)}
                style={{
                  height: mounted ? `${pct}%` : "0%",
                  transitionDelay: reduced ? "0ms" : `${idx * 45}ms`,
                }}
                className="w-full max-w-8 cursor-pointer bg-ink transition-[height,background-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:bg-olive focus-visible:outline focus-visible:outline-2 focus-visible:outline-olive"
              />
            </div>
            <span className="max-w-full truncate font-mono text-[0.65rem] text-muted" dir="ltr">
              {pt.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function AnimatedLineChart({
  data,
  emptyLabel,
}: {
  data: ChartPoint[];
  emptyLabel: string;
}) {
  const reduced = useReducedMotion();
  const [drawn, setDrawn] = useState(reduced);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (reduced) return;
    setDrawn(false);
    const t = setTimeout(() => setDrawn(true), 90);
    return () => clearTimeout(t);
  }, [reduced, data]);

  const hasAnyValue = data.some((d) => d.value > 0);
  if (!hasAnyValue || data.length < 2) {
    return (
      <div className="flex h-44 flex-col items-center justify-center border border-dashed border-hairline bg-bg/50 px-4 text-center">
        <svg className="h-12 w-40 opacity-25" viewBox="0 0 160 48" fill="none" aria-hidden="true">
          <path
            d="M4 38 C 28 34, 42 18, 68 24 C 94 30, 114 10, 156 14"
            stroke="#A68B68"
            strokeWidth="2"
          />
        </svg>
        <p className="mt-2 font-mono text-xs text-muted">{emptyLabel}</p>
      </div>
    );
  }

  const width = 520;
  const height = 140;
  const padX = 16;
  const padY = 16;
  const max = Math.max(1, ...data.map((d) => d.value));

  const points = data.map((d, idx) => {
    const x = padX + (idx / Math.max(1, data.length - 1)) * (width - padX * 2);
    const y = height - padY - (d.value / max) * (height - padY * 2);
    return { x, y, ...d };
  });

  const labelStep = Math.max(1, Math.ceil((points.length - 1) / 5));
  const labelIndices = new Set<number>();
  for (let idx = 0; idx < points.length; idx += labelStep) labelIndices.add(idx);
  labelIndices.add(points.length - 1);

  const pathD = points
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(" ");

  return (
    <div className="relative min-w-0 space-y-2">
      {activeIndex !== null && points[activeIndex] && (
        <div
          role="status"
          className="pointer-events-none absolute top-0 z-10 max-w-[calc(100%-1rem)] -translate-x-1/2 rounded bg-ink px-2.5 py-1.5 font-mono text-xs text-white shadow-lg"
          style={{
            left: `clamp(4rem, ${(activeIndex / Math.max(1, points.length - 1)) * 100}%, calc(100% - 4rem))`,
          }}
        >
          {points[activeIndex].label}: {points[activeIndex].value}
        </div>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="block h-36 w-full max-w-full"
        onClick={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          if (!bounds.width) return;
          const position = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
          setActiveIndex(Math.round(position * (points.length - 1)));
        }}
      >
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="#E5E0D7"
          strokeWidth="1"
        />
        <path
          d={pathD}
          fill="none"
          stroke="#A68B68"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="1000"
          strokeDashoffset={drawn ? "0" : "1000"}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
        {points.map((pt, idx) => (
          <circle
            key={`${pt.label}-${idx}`}
            cx={pt.x}
            cy={pt.y}
            r={activeIndex === idx ? "5" : "3.5"}
            tabIndex={0}
            role="img"
            aria-label={`${pt.label}: ${pt.value}`}
            onPointerEnter={() => setActiveIndex(idx)}
            onPointerLeave={(event) => {
              if (event.pointerType !== "touch") setActiveIndex(null);
            }}
            onFocus={() => setActiveIndex(idx)}
            onBlur={() => setActiveIndex(null)}
            className="cursor-pointer fill-ink stroke-surface-soft stroke-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-olive"
          />
        ))}
      </svg>
      <div className="relative h-5 min-w-0 px-1 font-mono text-[0.65rem] text-muted" dir="ltr" aria-hidden="true">
        {[...labelIndices].sort((a, b) => a - b).map((idx, tickIndex, ticks) => (
          <span
            key={`${points[idx].label}-${idx}`}
            className={`absolute truncate ${tickIndex === 0 ? "translate-x-0 text-left" : tickIndex === ticks.length - 1 ? "-translate-x-full text-right" : "-translate-x-1/2 text-center"}`}
            style={{
              left: `${(idx / Math.max(1, points.length - 1)) * 100}%`,
              maxWidth: `${Math.max(12, 100 / ticks.length)}%`,
            }}
          >
            {points[idx].label}
          </span>
        ))}
      </div>
    </div>
  );
}
