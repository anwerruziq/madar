"use client";

import {
  Activity,
  Database,
  Eye,
  MessageSquare,
  PhoneCall,
  Users,
  Globe,
  ArrowUpRight,
} from "lucide-react";
import type { ContactSubmission, SiteData } from "@/types/cms";
import type { Ga4DashboardReport } from "@/lib/analyticsTypes";
import { adminCopy, type AdminLocale } from "./adminI18n";
import { CountUpNumber, FadeRise } from "./AdminMotion";
import { AdminAnalyticsView } from "./AdminAnalyticsView";

interface AdminOverviewViewProps {
  locale: AdminLocale;
  data: SiteData;
  submissions: ContactSubmission[];
  ga4Report?: Ga4DashboardReport | null;
  ga4Error?: string | null;
  saving: boolean;
  onSyncFirestore: () => void;
  onOpenSubmissions: () => void;
  onOpenAnalytics: () => void;
}

export function AdminOverviewView({
  locale,
  data,
  submissions,
  ga4Report,
  ga4Error,
  saving,
  onSyncFirestore,
  onOpenSubmissions,
  onOpenAnalytics,
}: AdminOverviewViewProps) {
  const t = adminCopy[locale].overview;
  const isAr = locale === "ar";
  const newCount = submissions.filter((s) => s.status === "new").length;
  const hasGa4 = Boolean(ga4Report);
  const clicksTotal = ga4Report
    ? ga4Report.events.whatsapp_click + ga4Report.events.phone_click
    : null;

  const ga4StatusBadge = () => {
    if (hasGa4) return "GA4 · 30d";
    if (ga4Error === "ANALYTICS_NOT_CONFIGURED") {
      return isAr ? "إعدادات الربط ناقصة" : "Config Missing";
    }
    if (ga4Error === "UNAUTHORIZED" || ga4Error === "INVALID_TOKEN" || ga4Error === "FORBIDDEN") {
      return isAr ? "خطأ صلاحيات" : "Auth Error";
    }
    if (ga4Error) {
      return isAr ? "فشل الاتصال بـ GA4" : "GA4 Error";
    }
    return t.awaitingGa4;
  };
  const ga4BadgeText = ga4StatusBadge();

  const kpiCards = [
    {
      id: "visits",
      label: t.totalVisits,
      value: ga4Report ? ga4Report.summary.sessions : null,
      badge: ga4BadgeText,
      icon: Globe,
      isLive: hasGa4,
    },
    {
      id: "visitors",
      label: t.visitors,
      value: ga4Report ? ga4Report.summary.activeUsers : null,
      badge: ga4BadgeText,
      icon: Users,
      isLive: hasGa4,
    },
    {
      id: "sessions",
      label: t.sessions,
      value: ga4Report ? ga4Report.summary.sessions : null,
      badge: ga4BadgeText,
      icon: Activity,
      isLive: hasGa4,
    },
    {
      id: "pageviews",
      label: t.pageViews,
      value: ga4Report ? ga4Report.summary.pageViews : null,
      badge: ga4BadgeText,
      icon: Eye,
      isLive: hasGa4,
    },
    {
      id: "requests",
      label: t.contactRequests,
      value: submissions.length,
      badge: `${newCount} ${t.newBadge}`,
      icon: MessageSquare,
      isLive: true,
    },
    {
      id: "clicks",
      label: t.whatsappAndCalls,
      value: clicksTotal,
      badge: ga4BadgeText,
      icon: PhoneCall,
      isLive: hasGa4,
    },
  ];

  const recentSubmissions = submissions.slice(0, 5);

  return (
    <div className="space-y-6">
      <AdminAnalyticsView locale={locale} submissions={submissions} />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <FadeRise key={card.id} delayMs={idx * 55}>
              <div className="group flex h-full flex-col justify-between rounded-xl border border-hairline bg-surface-soft p-4 shadow-[0_1px_2px_rgba(41,45,50,0.03)] transition-all duration-300 hover:-translate-y-0.5 hover:border-olive/60 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-medium text-muted">{card.label}</span>
                  <span className="inline-flex h-9 w-9 items-center justify-center border border-hairline bg-bg text-ink transition-colors group-hover:border-olive/40 group-hover:text-olive">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <p className="font-mono text-3xl font-medium tracking-tight text-ink">
                    {card.value !== null ? <CountUpNumber value={card.value} /> : "—"}
                  </p>
                  <span
                    className={`inline-flex items-center border px-2 py-0.5 font-mono text-[0.68rem] ${
                      card.isLive
                        ? "border-olive/40 bg-olive/10 text-ink"
                        : "border-hairline bg-bg text-muted"
                    }`}
                  >
                    {card.badge}
                  </span>
                </div>
              </div>
            </FadeRise>
          );
        })}
      </div>

      {/* CMS Summary & Firestore Sync */}
      <FadeRise delayMs={160}>
        <div className="border border-hairline bg-surface-soft p-6 shadow-[0_1px_2px_rgba(41,45,50,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
            <div>
              <h2 className="text-base font-medium text-ink">{t.cmsSummaryTitle}</h2>
              <p className="mt-1 font-mono text-[0.7rem] text-muted">{t.realFirestoreData}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenAnalytics}
                className="inline-flex items-center gap-1.5 border border-hairline bg-bg px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-ink"
              >
                <span>{adminCopy[locale].nav.analytics}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={onSyncFirestore}
                className="inline-flex items-center gap-2 bg-ink px-4 py-2 text-xs font-medium text-bg transition-colors hover:bg-olive disabled:opacity-50"
              >
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{adminCopy[locale].syncFirestore}</span>
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="border border-hairline bg-bg/60 p-4">
              <p className="font-mono text-xs text-olive">{t.projectsLabel}</p>
              <p className="mt-2 font-mono text-2xl font-medium text-ink">
                <CountUpNumber value={data.projects.length} />
              </p>
            </div>
            <div className="border border-hairline bg-bg/60 p-4">
              <p className="font-mono text-xs text-olive">{t.servicesLabel}</p>
              <p className="mt-2 font-mono text-2xl font-medium text-ink">
                <CountUpNumber value={data.services.length} />
              </p>
            </div>
            <div className="border border-hairline bg-bg/60 p-4">
              <p className="font-mono text-xs text-olive">{t.partnersLabel}</p>
              <p className="mt-2 font-mono text-2xl font-medium text-ink">
                <CountUpNumber value={data.partners.length} />
              </p>
            </div>
            <div className="border border-hairline bg-bg/60 p-4">
              <p className="font-mono text-xs text-olive">{t.articlesLabel}</p>
              <p className="mt-2 font-mono text-2xl font-medium text-ink">
                <CountUpNumber value={data.articles.length} />
              </p>
            </div>
          </div>
        </div>
      </FadeRise>

      {/* Recent Submissions Preview */}
      <FadeRise delayMs={220}>
        <div className="border border-hairline bg-surface-soft p-6 shadow-[0_1px_2px_rgba(41,45,50,0.03)]">
          <div className="flex items-center justify-between gap-4 border-b border-hairline pb-4">
            <h2 className="text-base font-medium text-ink">{t.recentRequestsTitle}</h2>
            <button
              type="button"
              onClick={onOpenSubmissions}
              className="font-mono text-xs text-olive underline underline-offset-4 transition-colors hover:text-ink"
            >
              {t.viewAllRequests}
            </button>
          </div>

          {recentSubmissions.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">{t.noRequestsYet}</p>
          ) : (
            <div className="mt-4 divide-y divide-hairline">
              {recentSubmissions.map((sub) => (
                <div
                  key={sub.id ?? sub.createdAt}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-ink">
                      {sub.fullName || sub.phone}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {[sub.service, sub.projectLocation].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-muted" dir="ltr">
                      {sub.createdAt.slice(0, 10)}
                    </span>
                    <span
                      className={`border px-2 py-0.5 font-mono text-[0.68rem] ${
                        sub.status === "new"
                          ? "border-olive/50 bg-olive/10 text-ink"
                          : "border-hairline bg-bg text-muted"
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </FadeRise>
    </div>
  );
}
