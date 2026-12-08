"use client";

import { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";
import {
  Activity,
  AlertCircle,
  Eye,
  Globe,
  Loader2,
  MapPin,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Users,
} from "lucide-react";
import { getFirebaseApp } from "@/lib/firebase/config";
import type { AnalyticsRange, Ga4DashboardReport } from "@/lib/analyticsTypes";
import type { ContactSubmission } from "@/types/cms";
import { adminCopy, type AdminLocale } from "./adminI18n";
import { AnimatedLineChart, CountUpNumber, FadeRise } from "./AdminMotion";

interface AdminAnalyticsViewProps {
  locale: AdminLocale;
  submissions: ContactSubmission[];
}

const DONUT_COLORS = ["#A68B68", "#F3F0E9", "#77736D", "#D8D2C7", "#5A554E"];

function PlatformLogo({ platform }: { platform: string }) {
  const p = platform.toLowerCase();
  if (p === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#1877F2]" aria-hidden="true">
        <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
      </svg>
    );
  }
  if (p === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#E4405F]" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
      </svg>
    );
  }
  if (p === "whatsapp") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#25D366]" aria-hidden="true">
        <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2m5.82 14.12c-.24.68-1.41 1.3-1.96 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38h.58c.19 0 .44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.45 1.51.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.28.1 1.77.83 2.07.98.3.15.5.23.58.35.08.13.08.73-.16 1.41z" />
      </svg>
    );
  }
  if (p === "tiktok") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-ink" aria-hidden="true">
        <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
      </svg>
    );
  }
  if (p === "snapchat") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#FFFC00] stroke-ink stroke-[1.2]" aria-hidden="true">
        <path d="M12 2.5c-2.9 0-4.9 1.9-4.9 4.8 0 .7.1 1.4.2 2-.6.2-1.2.1-1.5.4-.3.3-.2.9.4 1.1.5.2.9.3.8.7-.2.9-1.4 2.1-2.8 2.6-.4.1-.6.5-.4.9.3.6 1.4.9 2.3 1.1.2.4.3 1 .7 1.2.5.2 1.1-.1 1.8.2.8.3 1.7 1.2 3.4 1.2s2.6-.9 3.4-1.2c.7-.3 1.3 0 1.8-.2.4-.2.5-.8.7-1.2.9-.2 2-.5 2.3-1.1.2-.4 0-.8-.4-.9-1.4-.5-2.6-1.7-2.8-2.6-.1-.4.3-.5.8-.7.6-.2.7-.8.4-1.1-.3-.3-.9-.2-1.5-.4.1-.6.2-1.3.2-2 0-2.9-2-4.8-4.9-4.8z" />
      </svg>
    );
  }
  if (p === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#0A66C2]" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    );
  }
  if (p === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#FF0000]" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    );
  }
  if (p === "telegram") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-[#26A5E4]" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 0 0-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
      </svg>
    );
  }
  if (p === "x") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-ink" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (p === "google search" || p === "google ads") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
    );
  }
  return <Globe className="h-4 w-4 shrink-0 text-olive" aria-hidden="true" />;
}

export function AdminAnalyticsView({ locale, submissions }: AdminAnalyticsViewProps) {
  const t = adminCopy[locale].analytics;
  const isAr = locale === "ar";
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const [report, setReport] = useState<Ga4DashboardReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const fetchReport = async (selectedRange: AnalyticsRange) => {
    setLoading(true);
    setErrorCode(null);
    try {
      const app = getFirebaseApp();
      const user = app ? getAuth(app).currentUser : null;
      const token = user ? await user.getIdToken() : "";
      if (!token) {
        setErrorCode("UNAUTHORIZED");
        setReport(null);
        return;
      }

      const res = await fetch(`/api/admin/analytics?range=${selectedRange}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorCode(body.error || `HTTP_${res.status}`);
        setReport(null);
        return;
      }

      const json = (await res.json()) as Ga4DashboardReport;
      setReport(json);
    } catch {
      setErrorCode("NETWORK_ERROR");
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport(range);
  }, [range]);

  const statusMessage = () => {
    if (errorCode === "ANALYTICS_NOT_CONFIGURED") {
      return isAr
        ? "متغيرات GA4_SERVICE_ACCOUNT_JSON أو GA4_PROPERTY_ID غير مهيأة في هذه البيئة."
        : "GA4_SERVICE_ACCOUNT_JSON or GA4_PROPERTY_ID is not configured in this environment.";
    }
    if (errorCode === "UNAUTHORIZED" || errorCode === "INVALID_TOKEN" || errorCode === "FORBIDDEN") {
      return isAr
        ? "يلزم تسجيل الدخول بحساب مسؤول مخوّل لعرض بيانات Google Analytics 4."
        : "Authorized admin sign-in is required to load Google Analytics 4 data.";
    }
    if (errorCode) {
      return isAr
        ? "تعذّر جلب تقارير Google Analytics 4 حاليًا. يرجى المحاولة مرة أخرى."
        : "Unable to fetch Google Analytics 4 reports right now. Please try again.";
    }
    return null;
  };

  const errText = statusMessage();
  const maxPageViews = Math.max(1, ...(report?.topPages.map((p) => p.pageViews) ?? [1]));

  // Build SVG Donut segments
  const channels = report?.channels ?? [];
  const totalSessions = channels.reduce((sum, c) => sum + c.sessions, 0);
  let cumulativePct = 0;

  return (
    <div className="space-y-6">
      {/* Top Controls & Range Selector */}
      <FadeRise>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-band p-5 text-on-band">
          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-olive">
              Google Analytics 4 · Data API
            </p>
            <h2 className="mt-1 text-base font-medium text-on-band">
              {isAr ? "تحليلات الأداء المباشرة" : "Live Performance Analytics"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex flex-wrap gap-1 rounded-lg border border-on-band/15 bg-scrim p-1"
              role="group"
              aria-label="Time range"
            >
              {(["today", "7d", "30d", "90d"] as AnalyticsRange[]).map((key) => {
                const active = range === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRange(key)}
                    className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors ${
                      active
                        ? "bg-olive text-ink font-medium"
                        : "text-on-band/75 hover:bg-on-band/10 hover:text-on-band"
                    }`}
                  >
                    {t.ranges[key]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => fetchReport(range)}
              disabled={loading}
              aria-label={isAr ? "تحديث البيانات" : "Refresh"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-on-band/20 bg-scrim text-on-band transition-colors hover:border-olive hover:text-olive disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </FadeRise>

      {/* Loading / Error State */}
      {loading && (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-hairline bg-surface-soft p-10 text-sm text-muted">
          <Loader2 className="h-5 w-5 animate-spin text-olive" />
          <span>{isAr ? "جاري جلب تقارير Google Analytics 4..." : "Loading GA4 reports..."}</span>
        </div>
      )}

      {!loading && errText && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-olive/40 bg-surface-soft p-5 text-sm text-ink"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-olive" />
          <div>
            <p className="font-medium">{errText}</p>
            <p className="mt-1 font-mono text-xs text-muted">
              {isAr
                ? `إجمالي الطلبات المسجلة في Firestore: ${submissions.length}`
                : `Total Firestore submissions: ${submissions.length}`}
            </p>
          </div>
        </div>
      )}

      {/* Main Analytics Dashboard Grid (Matching Reference Layout with MADAREC Palette) */}
      {!loading && report && (
        <>
          {report.summary.sessions === 0 && report.summary.activeUsers === 0 && (
            <div className="rounded-xl border border-olive/35 bg-surface-soft px-5 py-4 text-xs text-ink">
              {isAr
                ? "تم الاتصال بـ Google Analytics 4 بنجاح، ولا توجد بيانات زيارات مسجلة لهذه الفترة حتى الآن."
                : "Connected to Google Analytics 4 successfully. No traffic data recorded for this period yet."}
            </div>
          )}
          {/* Row 1: 4 Summary KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: isAr ? "المستخدمون النشطون" : "Active Users",
                val: report.summary.activeUsers,
                icon: Users,
              },
              {
                label: isAr ? "المستخدمون الجدد" : "New Users",
                val: report.summary.newUsers,
                icon: Users,
              },
              {
                label: isAr ? "الجلسات" : "Sessions",
                val: report.summary.sessions,
                icon: Activity,
              },
              {
                label: isAr ? "مشاهدات الصفحات" : "Page Views",
                val: report.summary.pageViews,
                icon: Eye,
              },
            ].map((kpi, idx) => {
              const Icon = kpi.icon;
              return (
                <FadeRise key={kpi.label} delayMs={idx * 50}>
                  <div className="rounded-xl border border-on-band/10 bg-band p-5 text-on-band transition-colors hover:border-olive/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-on-band/70">{kpi.label}</span>
                      <Icon className="h-4 w-4 text-olive" />
                    </div>
                    <p className="mt-3 font-mono text-3xl font-medium text-on-band">
                      <CountUpNumber value={kpi.val} />
                    </p>
                  </div>
                </FadeRise>
              );
            })}
          </div>

          {/* Row 2: Main Trend Curve (8 cols) + Top Sources Donut (4 cols) */}
          <div className="grid gap-6 lg:grid-cols-12">
            <FadeRise delayMs={120} className="lg:col-span-8">
              <div className="h-full rounded-xl border border-on-band/10 bg-band p-6 text-on-band">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-on-band">{t.visitsTrend}</h3>
                  <span className="font-mono text-xs text-olive">{t.ranges[range]}</span>
                </div>
                <div className="mt-5">
                  <AnimatedLineChart
                    data={report.dailyTrend.map((d) => ({
                      label: d.label,
                      value: d.sessions,
                    }))}
                    emptyLabel={isAr ? "لا توجد زيارات مسجلة في هذه الفترة" : "No sessions in this range"}
                  />
                </div>
              </div>
            </FadeRise>

            <FadeRise delayMs={160} className="lg:col-span-4">
              <div className="h-full rounded-xl border border-on-band/10 bg-band p-6 text-on-band">
                <h3 className="text-sm font-medium text-on-band">{t.trafficSources}</h3>
                {channels.length === 0 ? (
                  <p className="mt-8 text-center font-mono text-xs text-on-band/60">
                    {isAr ? "لا توجد بيانات مصادر بعد" : "No channel data yet"}
                  </p>
                ) : (
                  <div className="mt-5 flex flex-col items-center gap-5">
                    <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90">
                      {channels.slice(0, 5).map((ch, idx) => {
                        const pct = totalSessions > 0 ? (ch.sessions / totalSessions) * 100 : 0;
                        const radius = 44;
                        const circ = 2 * Math.PI * radius;
                        const dash = (pct / 100) * circ;
                        const offset = -((cumulativePct / 100) * circ);
                        cumulativePct += pct;
                        return (
                          <circle
                            key={ch.channel}
                            cx="60"
                            cy="60"
                            r={radius}
                            fill="transparent"
                            stroke={DONUT_COLORS[idx % DONUT_COLORS.length]}
                            strokeWidth="14"
                            strokeDasharray={`${dash} ${circ - dash}`}
                            strokeDashoffset={offset}
                          />
                        );
                      })}
                    </svg>
                    <div className="w-full space-y-2 text-xs">
                      {channels.slice(0, 5).map((ch, idx) => (
                        <div key={ch.channel} className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 truncate text-on-band/85">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                            />
                            <span className="truncate">{ch.channel}</span>
                          </span>
                          <span className="font-mono text-olive">{ch.sharePct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </FadeRise>
          </div>

          {/* Row 3: Top Pages + Tracked Events + Devices & Locations */}
          <div className="grid gap-6 lg:grid-cols-12">
            <FadeRise delayMs={200} className="lg:col-span-5">
              <div className="h-full rounded-xl border border-hairline bg-surface-soft p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-ink">{t.topPages}</h3>
                  <Globe className="h-4 w-4 text-olive" />
                </div>
                {report.topPages.length === 0 ? (
                  <p className="mt-6 text-xs text-muted">
                    {isAr ? "لا توجد مشاهدات مسجلة" : "No page views recorded"}
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {report.topPages.map((pg) => (
                      <div key={pg.path} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-mono text-ink" dir="ltr">
                            {pg.path}
                          </span>
                          <span className="font-mono text-muted">{pg.pageViews}</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg">
                          <div
                            className="h-full bg-olive transition-all duration-700"
                            style={{ width: `${Math.max(6, Math.round((pg.pageViews / maxPageViews) * 100))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </FadeRise>

            <FadeRise delayMs={240} className="lg:col-span-4">
              <div className="h-full rounded-xl border border-hairline bg-surface-soft p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-ink">{t.conversions}</h3>
                  <MousePointerClick className="h-4 w-4 text-olive" />
                </div>
                <div className="mt-4 divide-y divide-hairline text-xs">
                  {(
                    [
                      { key: "whatsapp_click", label: t.whatsappClicks },
                      { key: "phone_click", label: t.callClicks },
                      { key: "email_click", label: isAr ? "نقرات البريد" : "Email Clicks" },
                      { key: "contact_form_submit", label: t.formSubmits },
                      { key: "main_cta_click", label: isAr ? "نقرات CTA الرئيسية" : "Main CTA Clicks" },
                    ] as const
                  ).map((ev) => (
                    <div key={ev.key} className="flex items-center justify-between py-2.5">
                      <span className="text-ink-body">{ev.label}</span>
                      <span className="font-mono font-medium text-ink">
                        <CountUpNumber value={report.events[ev.key]} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </FadeRise>

            <FadeRise delayMs={280} className="lg:col-span-3">
              <div className="flex h-full flex-col gap-4">
                <div className="rounded-xl border border-hairline bg-surface-soft p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-ink">{t.devices}</h3>
                    <Monitor className="h-4 w-4 text-olive" />
                  </div>
                  <div className="mt-3 space-y-2 text-xs">
                    {report.devices.length === 0 ? (
                      <p className="text-muted">—</p>
                    ) : (
                      report.devices.map((d) => (
                        <div key={d.device} className="flex items-center justify-between">
                          <span className="capitalize text-ink-body">{d.device}</span>
                          <span className="font-mono text-ink">{d.activeUsers}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="flex-1 rounded-xl border border-hairline bg-surface-soft p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-ink">{t.geo}</h3>
                    <MapPin className="h-4 w-4 text-olive" />
                  </div>
                  <div className="mt-3 space-y-2 text-xs">
                    {report.locations.length === 0 ? (
                      <p className="text-muted">—</p>
                    ) : (
                      report.locations.slice(0, 5).map((loc, idx) => (
                        <div key={`${loc.country}-${loc.city}-${idx}`} className="flex items-center justify-between gap-2">
                          <span className="truncate text-ink-body">
                            {loc.city !== "(not set)" ? `${loc.city}, ${loc.country}` : loc.country}
                          </span>
                          <span className="font-mono text-ink">{loc.activeUsers}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </FadeRise>
          </div>

          <FadeRise delayMs={300}>
            <div className="rounded-xl border border-hairline bg-surface-soft p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                <h3 className="text-sm font-medium text-ink">
                  {isAr ? "إحصائيات المنصات (GA4 + Firestore)" : "Platform Breakdown (GA4 + Firestore)"}
                </h3>
                <span className="font-mono text-xs text-muted">
                  {isAr ? "المستخدمون · الجلسات · الطلبات · التحويل" : "Users · Sessions · Leads · Conv."}
                </span>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-start text-xs">
                  <thead>
                    <tr className="border-b border-hairline font-mono text-[0.7rem] text-muted">
                      <th className="px-3 py-2 text-start">{isAr ? "المنصة" : "Platform"}</th>
                      <th className="px-3 py-2 text-start">{isAr ? "المستخدمون" : "Users"}</th>
                      <th className="px-3 py-2 text-start">{isAr ? "الجلسات" : "Sessions"}</th>
                      <th className="px-3 py-2 text-start">{isAr ? "الطلبات" : "Leads"}</th>
                      <th className="px-3 py-2 text-start">{isAr ? "معدل التحويل" : "Conv. Rate"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {[
                      "Facebook",
                      "Instagram",
                      "WhatsApp",
                      "TikTok",
                      "Snapchat",
                      "LinkedIn",
                      "YouTube",
                      "Telegram",
                      "X",
                      "Google Search",
                      "Google Ads",
                      "Direct",
                      "Referral",
                    ].map((platform) => {
                      const matching = (report.campaigns ?? []).filter(
                        (c) => c.platform.toLowerCase() === platform.toLowerCase()
                      );
                      const users = matching.reduce((sum, c) => sum + c.activeUsers, 0);
                      const sessions = matching.reduce((sum, c) => sum + c.sessions, 0);
                      const leads = submissions.filter(
                        (s) => s.attribution?.platform?.toLowerCase() === platform.toLowerCase()
                      ).length;
                      const convRate = sessions > 0 ? ((leads / sessions) * 100).toFixed(1) : "0.0";
                      return (
                        <tr key={platform} className="hover:bg-bg/40">
                          <td className="px-3 py-2 font-medium text-ink">
                            <span className="inline-flex items-center gap-2">
                              <PlatformLogo platform={platform} />
                              <span>{platform}</span>
                            </span>
                          </td>
                          <td className="px-3 py-2 font-mono text-ink">{users}</td>
                          <td className="px-3 py-2 font-mono text-ink">{sessions}</td>
                          <td className="px-3 py-2 font-mono font-medium text-olive">{leads}</td>
                          <td className="px-3 py-2 font-mono text-muted">{convRate}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </FadeRise>

          <FadeRise delayMs={320}>
            <div className="rounded-xl border border-hairline bg-surface-soft p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                <h3 className="text-sm font-medium text-ink">
                  {isAr ? "أداء الحملات ومصادر الزيارات (GA4 + Firestore)" : "Campaign & Source Attribution (GA4 + Firestore)"}
                </h3>
                <span className="font-mono text-xs text-muted">
                  {isAr ? `إجمالي الطلبات: ${submissions.length}` : `Total Leads: ${submissions.length}`}
                </span>
              </div>
              {(!report.campaigns || report.campaigns.length === 0) ? (
                <p className="py-6 text-center text-xs text-muted">
                  {isAr ? "لا توجد بيانات حملات مسجلة في GA4 لهذه الفترة." : "No GA4 campaign data recorded for this period."}
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-start text-xs">
                    <thead>
                      <tr className="border-b border-hairline font-mono text-[0.7rem] text-muted">
                        <th className="px-3 py-2 text-start">{isAr ? "الحملة" : "Campaign"}</th>
                        <th className="px-3 py-2 text-start">{isAr ? "المنصة" : "Platform"}</th>
                        <th className="px-3 py-2 text-start">{isAr ? "المصدر" : "Source"}</th>
                        <th className="px-3 py-2 text-start">{isAr ? "المستخدمون" : "Users"}</th>
                        <th className="px-3 py-2 text-start">{isAr ? "الجلسات" : "Sessions"}</th>
                        <th className="px-3 py-2 text-start">{isAr ? "الطلبات" : "Leads"}</th>
                        <th className="px-3 py-2 text-start">{isAr ? "معدل التحويل" : "Conv. Rate"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {report.campaigns.map((c, idx) => {
                        const leads = submissions.filter(
                          (s) =>
                            (c.campaign !== "(not set)" && s.attribution?.campaign === c.campaign) ||
                            (s.attribution?.platform && s.attribution.platform.toLowerCase() === c.platform.toLowerCase())
                        ).length;
                        const convRate = c.sessions > 0 ? ((leads / c.sessions) * 100).toFixed(1) : "0.0";
                        return (
                          <tr key={`${c.campaign}-${c.source}-${idx}`} className="hover:bg-bg/40">
                            <td className="px-3 py-2.5 font-medium text-ink">{c.campaign}</td>
                            <td className="px-3 py-2.5 text-olive">{c.platform}</td>
                            <td className="px-3 py-2.5 font-mono text-muted" dir="ltr">{c.source} / {c.medium}</td>
                            <td className="px-3 py-2.5 font-mono text-ink">{c.activeUsers}</td>
                            <td className="px-3 py-2.5 font-mono text-ink">{c.sessions}</td>
                            <td className="px-3 py-2.5 font-mono font-medium text-ink">{leads}</td>
                            <td className="px-3 py-2.5 font-mono text-olive">{convRate}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </FadeRise>
        </>
      )}
    </div>
  );
}
