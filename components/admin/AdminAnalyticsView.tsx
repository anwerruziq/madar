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
                          <td className="px-3 py-2 font-medium text-ink">{platform}</td>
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
