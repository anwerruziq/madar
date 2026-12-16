"use client";

import { useMemo, useState } from "react";
import { Search, ChevronDown, ChevronUp } from "lucide-react";
import type { ContactSubmission } from "@/types/cms";
import { adminCopy, type AdminLocale } from "./adminI18n";
import { FadeRise } from "./AdminMotion";

interface AdminSubmissionsTableProps {
  locale: AdminLocale;
  submissions: ContactSubmission[];
  onChangeStatus: (id: string, nextStatus: ContactSubmission["status"]) => Promise<void>;
}

export function AdminSubmissionsTable({
  locale,
  submissions,
  onChangeStatus,
}: AdminSubmissionsTableProps) {
  const t = adminCopy[locale].submissions;
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ContactSubmission["status"]>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return submissions.filter((sub) => {
      if (statusFilter !== "all" && sub.status !== statusFilter) return false;
      if (!q) return true;
      const hay = [
        sub.fullName,
        sub.phone,
        sub.email,
        sub.service,
        sub.projectLocation,
        sub.projectDescription,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [submissions, query, statusFilter]);

  const statusBadgeClass = (st: ContactSubmission["status"]) => {
    if (st === "new") return "border-olive/50 bg-olive/10 text-ink";
    if (st === "reviewed") return "border-ink/30 bg-ink/5 text-ink";
    return "border-hairline bg-bg text-muted";
  };

  return (
    <FadeRise>
      <div className="space-y-4">
        {/* Search & Status Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border border-hairline bg-surface-soft p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full border border-hairline bg-bg py-2 pe-3 ps-9 text-xs text-ink placeholder:text-muted focus:border-olive focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: t.allStatuses },
                { id: "new", label: t.statusNew },
                { id: "reviewed", label: t.statusReviewed },
                { id: "archived", label: t.statusArchived },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`border px-3 py-1.5 text-xs transition-colors ${
                  statusFilter === opt.id
                    ? "border-ink bg-ink text-bg"
                    : "border-hairline bg-bg text-ink-body hover:border-ink"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="border border-hairline bg-surface-soft p-10 text-center text-sm text-muted">
            {t.empty}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto border border-hairline bg-surface-soft lg:block">
              <table className="w-full border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b border-hairline bg-bg/70 font-mono text-[0.7rem] text-muted">
                    <th className="px-4 py-3 text-start font-medium">{t.colClient}</th>
                    <th className="px-4 py-3 text-start font-medium">{t.colPhone}</th>
                    <th className="px-4 py-3 text-start font-medium">{t.colService}</th>
                    <th className="px-4 py-3 text-start font-medium">{t.colLocation}</th>
                    <th className="px-4 py-3 text-start font-medium">{t.colDate}</th>
                    <th className="px-4 py-3 text-start font-medium">{t.colStatus}</th>
                    <th className="px-4 py-3 text-end font-medium">{t.colDetails}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {filtered.map((sub) => {
                    const rowId = sub.id ?? sub.createdAt;
                    const isExpanded = expandedId === rowId;
                    return (
                      <>
                        <tr key={rowId} className="transition-colors hover:bg-bg/40">
                          <td className="px-4 py-3.5 font-medium text-ink">
                            <div>{sub.fullName || "—"}</div>
                            {sub.email && (
                              <div className="mt-0.5 font-mono text-[0.68rem] text-muted" dir="ltr">
                                {sub.email}
                              </div>
                            )}
                            <div className="mt-1 inline-flex items-center gap-1 border border-hairline bg-bg px-1.5 py-0.5 font-mono text-[0.65rem] text-olive">
                              <span>{sub.attribution?.platform || (locale === "ar" ? "غير معروف" : "Unknown")}</span>
                              {sub.attribution?.campaign && <span>· {sub.attribution.campaign}</span>}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-ink" dir="ltr">
                            {sub.phone}
                          </td>
                          <td className="px-4 py-3.5 text-ink-body">{sub.service || "—"}</td>
                          <td className="px-4 py-3.5 text-ink-body">{sub.projectLocation || "—"}</td>
                          <td className="px-4 py-3.5 font-mono text-muted" dir="ltr">
                            {sub.createdAt.slice(0, 10)}
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              value={sub.status}
                              onChange={(e) => {
                                if (!sub.id) return;
                                onChangeStatus(
                                  sub.id,
                                  e.target.value as ContactSubmission["status"]
                                );
                              }}
                              className={`border px-2.5 py-1 text-xs focus:outline-none ${statusBadgeClass(
                                sub.status
                              )}`}
                            >
                              <option value="new">{t.statusNew}</option>
                              <option value="reviewed">{t.statusReviewed}</option>
                              <option value="archived">{t.statusArchived}</option>
                            </select>
                          </td>
                          <td className="px-4 py-3.5 text-end">
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : rowId)}
                              className="inline-flex items-center gap-1 border border-hairline px-2.5 py-1 text-xs text-ink hover:border-ink"
                            >
                              <span>{isExpanded ? t.hideDetails : t.showDetails}</span>
                              {isExpanded ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr key={`${rowId}-details`} className="bg-bg/50">
                            <td colSpan={7} className="px-4 py-4 text-sm leading-relaxed text-ink-body">
                              {sub.projectDescription || "—"}
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 lg:hidden">
              {filtered.map((sub) => {
                const rowId = sub.id ?? sub.createdAt;
                return (
                  <div key={rowId} className="space-y-3 border border-hairline bg-surface-soft p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-ink">{sub.fullName || sub.phone}</p>
                        <p className="font-mono text-xs text-muted" dir="ltr">
                          {[sub.phone, sub.email, sub.createdAt.slice(0, 10)]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                      <select
                        value={sub.status}
                        onChange={(e) => {
                          if (!sub.id) return;
                          onChangeStatus(sub.id, e.target.value as ContactSubmission["status"]);
                        }}
                        className={`border px-2.5 py-1 text-xs ${statusBadgeClass(sub.status)}`}
                      >
                        <option value="new">{t.statusNew}</option>
                        <option value="reviewed">{t.statusReviewed}</option>
                        <option value="archived">{t.statusArchived}</option>
                      </select>
                    </div>
                    {(sub.service || sub.projectLocation) && (
                      <p className="text-xs text-olive">
                        {[sub.service, sub.projectLocation].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    {sub.projectDescription && (
                      <p className="border-t border-hairline pt-2.5 text-xs leading-relaxed text-ink-body">
                        {sub.projectDescription}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </FadeRise>
  );
}
