"use client";

import { useMemo, useState } from "react";
import { BarChart3, Globe, Monitor, PhoneCall, MessageSquare, Send } from "lucide-react";
import type { ContactSubmission } from "@/types/cms";
import { adminCopy, type AdminLocale } from "./adminI18n";
import { AnimatedBarChart, AnimatedLineChart, CountUpNumber, FadeRise } from "./AdminMotion";

type TimeRange = "today" | "7d" | "30d" | "90d";

interface AdminAnalyticsViewProps {
  locale: AdminLocale;
  submissions: ContactSubmission[];
}

export function AdminAnalyticsView({ locale, submissions }: AdminAnalyticsViewProps) {
  const t = adminCopy[locale].analytics;
  const [range, setRange] = useState<TimeRange>("30d");
  const hasGa4Id = Boolean(process.env.NEXT_PUBLIC_GA4_ID);

  const filteredSubmissions = useMemo(() => {
    const now = Date.now();
    const daysMap: Record<TimeRange, number> = { today: 1, "7d": 7, "30d": 30, "90d": 90 };
    const cutoff = now - daysMap[range] * 24 * 60 * 60 * 1000;
    return submissions.filter((s) => {
      const ts = new Date(s.createdAt).getTime();
      return Number.isNaN(ts) ? true : ts >= cutoff;
    });
  }, [submissions, range]);

  const submissionsByDay = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of filteredSubmissions) {
      const day = s.createdAt.slice(0, 10);
      if (day) counts.set(day, (counts.get(day) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-10)
      .map(([label, value]) => ({ label: label.slice(5), value }));
  }, [filteredSubmissions]);

  const emptySources = t.sourcesList.map((label) => ({ label, value: 0 }));

  return (
    <div className="space-y-6">
      {/* Header Controls & Honest Connection Banner */}
      <FadeRise>
        <div className="border border-hairline bg-surface-soft p-6 shadow-[0_1px_2px_rgba(41,45,50,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 border border-olive/40 bg-olive/10 px-2.5 py-1 font-mono text-[0.7rem] text-ink">
                  <BarChart3 className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                  <span>{t.connectionTitle}</span>
                </span>
                <span className="border border-hairline bg-bg px-2.5 py-1 font-mono text-[0.68rem] text-muted">
                  {hasGa4Id ? t.ga4ConfiguredBadge : t.ga4MissingBadge}
                </span>
              </div>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-body">
                {t.connectionDesc}
              </p>
            </div>

            {/* Time Range Selector */}
            <div
              className="flex flex-wrap gap-1 border border-hairline bg-bg p-1"
              role="group"
              aria-label="Time range"
            >
              {(["today", "7d", "30d", "90d"] as TimeRange[]).map((key) => {
                const active = range === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRange(key)}
                    className={`px-3 py-1.5 font-mono text-xs transition-colors ${
                      active
                        ? "bg-ink text-bg"
                        : "text-ink-body hover:bg-surface-soft hover:text-ink"
                    }`}
                  >
                    {t.ranges[key]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </FadeRise>

      {/* Conversion Events Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <FadeRise delayMs={50}>
          <div className="border border-hairline bg-surface-soft p-5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>{t.whatsappClicks}</span>
              <MessageSquare className="h-4 w-4 text-olive" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-2xl font-medium text-ink">—</p>
            <p className="mt-1 font-mono text-[0.68rem] text-muted">{t.awaitingShort}</p>
          </div>
        </FadeRise>

        <FadeRise delayMs={100}>
          <div className="border border-hairline bg-surface-soft p-5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>{t.callClicks}</span>
              <PhoneCall className="h-4 w-4 text-olive" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-2xl font-medium text-ink">—</p>
            <p className="mt-1 font-mono text-[0.68rem] text-muted">{t.awaitingShort}</p>
          </div>
        </FadeRise>

        <FadeRise delayMs={150}>
          <div className="border border-hairline bg-surface-soft p-5">
            <div className="flex items-center justify-between text-xs text-muted">
              <span>{t.formSubmits}</span>
              <Send className="h-4 w-4 text-olive" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-2xl font-medium text-ink">
              <CountUpNumber value={filteredSubmissions.length} />
            </p>
            <p className="mt-1 font-mono text-[0.68rem] text-olive">{t.ranges[range]}</p>
          </div>
        </FadeRise>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeRise delayMs={180}>
          <div className="border border-hairline bg-surface-soft p-6">
            <h3 className="text-sm font-medium text-ink">{t.visitsTrend}</h3>
            <div className="mt-4">
              <AnimatedLineChart data={[]} emptyLabel={t.connectionTitle} />
            </div>
          </div>
        </FadeRise>

        <FadeRise delayMs={220}>
          <div className="border border-hairline bg-surface-soft p-6">
            <h3 className="text-sm font-medium text-ink">{t.submissionsTrend}</h3>
            <div className="mt-4">
              <AnimatedBarChart data={submissionsByDay} emptyLabel={t.awaitingShort} />
            </div>
          </div>
        </FadeRise>
      </div>

      {/* Traffic Sources + Top Pages + Devices + Geo */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FadeRise delayMs={250}>
          <div className="border border-hairline bg-surface-soft p-6">
            <h3 className="text-sm font-medium text-ink">{t.trafficSources}</h3>
            <div className="mt-4 divide-y divide-hairline">
              {emptySources.map((src) => (
                <div key={src.label} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="font-medium text-ink" dir="ltr">
                    {src.label}
                  </span>
                  <span className="font-mono text-muted">{t.awaitingShort}</span>
                </div>
              ))}
            </div>
          </div>
        </FadeRise>

        <div className="space-y-6">
          <FadeRise delayMs={280}>
            <div className="border border-hairline bg-surface-soft p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-ink">{t.topPages}</h3>
                <Globe className="h-4 w-4 text-muted" aria-hidden="true" />
              </div>
              <p className="mt-4 font-mono text-xs text-muted">{t.connectionTitle}</p>
            </div>
          </FadeRise>

          <div className="grid gap-4 sm:grid-cols-2">
            <FadeRise delayMs={310}>
              <div className="border border-hairline bg-surface-soft p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-ink">{t.devices}</h3>
                  <Monitor className="h-4 w-4 text-muted" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-xs text-muted">{t.awaitingShort}</p>
              </div>
            </FadeRise>

            <FadeRise delayMs={340}>
              <div className="border border-hairline bg-surface-soft p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-ink">{t.geo}</h3>
                  <Globe className="h-4 w-4 text-muted" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-xs text-muted">{t.awaitingShort}</p>
              </div>
            </FadeRise>
          </div>
        </div>
      </div>
    </div>
  );
}
