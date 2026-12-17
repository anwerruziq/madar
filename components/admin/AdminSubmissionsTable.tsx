"use client";

import { Fragment, useMemo, useState } from "react";
import { Search, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import type { ContactSubmission } from "@/types/cms";
import { adminCopy, type AdminLocale } from "./adminI18n";
import { FadeRise } from "./AdminMotion";

interface AdminSubmissionsTableProps {
  locale: AdminLocale;
  submissions: ContactSubmission[];
  onChangeStatus: (id: string, nextStatus: ContactSubmission["status"]) => Promise<void>;
  onDelete: (ids: string[]) => Promise<void>;
}

export function AdminSubmissionsTable({
  locale,
  submissions,
  onChangeStatus,
  onDelete,
}: AdminSubmissionsTableProps) {
  const t = adminCopy[locale].submissions;
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ContactSubmission["status"]>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmIds, setConfirmIds] = useState<string[] | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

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

  const visibleIds = filtered.flatMap((submission) => submission.id ? [submission.id] : []);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  const toggleVisibleSelection = () => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) visibleIds.forEach((id) => next.delete(id));
      else visibleIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const toggleSelection = (id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const requestDelete = (ids: string[]) => {
    if (!ids.length) return;
    setDeleteError(null);
    setConfirmIds(ids);
  };

  const confirmDeletion = async () => {
    if (!confirmIds || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await onDelete(confirmIds);
      setSelectedIds((current) => {
        const next = new Set(current);
        confirmIds.forEach((id) => next.delete(id));
        return next;
      });
      setConfirmIds(null);
    } catch {
      setDeleteError(t.deleteFailed);
    } finally {
      setDeleting(false);
    }
  };

  const statusBadgeClass = (st: ContactSubmission["status"]) => {
    if (st === "new") return "border-olive/50 bg-olive/10 text-ink";
    if (st === "reviewed") return "border-ink/30 bg-ink/5 text-ink";
    return "border-hairline bg-bg text-muted";
  };

  return (
    <>
    <FadeRise>
      <div className="space-y-4">
        {/* Search & Status Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border border-hairline bg-surface-soft p-4">
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <label className="inline-flex min-h-9 items-center gap-2 text-xs text-ink-body">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                onChange={toggleVisibleSelection}
                disabled={visibleIds.length === 0 || deleting}
                className="h-4 w-4 accent-ink"
              />
              <span>{t.selectVisible}</span>
            </label>
            {selectedIds.size > 0 && (
              <button
                type="button"
                onClick={() => requestDelete([...selectedIds])}
                disabled={deleting}
                className="inline-flex min-h-9 items-center gap-2 border border-red-700/40 px-3 py-2 text-xs text-red-800 transition-colors hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.deleteSelected} ({selectedIds.size})</span>
              </button>
            )}
          </div>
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
                    <th className="px-3 py-3" aria-label={t.selectVisible} />
                    <th className="px-4 py-3 text-start font-medium">{t.colClient}</th>
                    <th className="px-4 py-3 text-start font-medium">{t.colPhone}</th>
                    <th className="px-4 py-3 text-start font-medium">{t.colService}</th>
                    <th className="px-4 py-3 text-start font-medium">{t.colLocation}</th>
                    <th className="px-4 py-3 text-start font-medium">{t.colDate}</th>
                    <th className="px-4 py-3 text-start font-medium">{t.colStatus}</th>
                    <th className="px-4 py-3 text-end font-medium">{t.colDetails}</th>
                    <th className="px-4 py-3 text-end font-medium">{t.delete}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {filtered.map((sub) => {
                    const rowId = sub.id ?? sub.createdAt;
                    const isExpanded = expandedId === rowId;
                    return (
                      <Fragment key={rowId}>
                        <tr key={rowId} className="transition-colors hover:bg-bg/40">
                          <td className="px-3 py-3.5">
                            <input
                              type="checkbox"
                              checked={Boolean(sub.id && selectedIds.has(sub.id))}
                              onChange={() => sub.id && toggleSelection(sub.id)}
                              disabled={!sub.id || deleting}
                              aria-label={`${t.selectRequest}: ${sub.fullName || sub.phone}`}
                              className="h-4 w-4 accent-ink"
                            />
                          </td>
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
                          <td className="px-3 py-3.5 text-end">
                            <button
                              type="button"
                              onClick={() => sub.id && requestDelete([sub.id])}
                              disabled={!sub.id || deleting}
                              aria-label={`${t.delete}: ${sub.fullName || sub.phone}`}
                              title={t.delete}
                              className="inline-flex min-h-9 min-w-9 items-center justify-center border border-red-700/40 text-red-800 transition-colors hover:bg-red-50 disabled:opacity-40"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr key={`${rowId}-details`} className="bg-bg/50">
                            <td colSpan={9} className="px-4 py-4 text-sm leading-relaxed text-ink-body">
                              {sub.projectDescription || "—"}
                            </td>
                          </tr>
                        )}
                      </Fragment>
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
                      <div className="flex min-w-0 items-start gap-2">
                        <input
                          type="checkbox"
                          checked={Boolean(sub.id && selectedIds.has(sub.id))}
                          onChange={() => sub.id && toggleSelection(sub.id)}
                          disabled={!sub.id || deleting}
                          aria-label={`${t.selectRequest}: ${sub.fullName || sub.phone}`}
                          className="mt-1 h-4 w-4 shrink-0 accent-ink"
                        />
                        <div className="min-w-0">
                        <p className="text-sm font-medium text-ink">{sub.fullName || sub.phone}</p>
                        <p className="font-mono text-xs text-muted" dir="ltr">
                          {[sub.phone, sub.email, sub.createdAt.slice(0, 10)]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        </div>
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
                    <button
                      type="button"
                      onClick={() => sub.id && requestDelete([sub.id])}
                      disabled={!sub.id || deleting}
                      className="inline-flex min-h-9 items-center gap-2 border border-red-700/40 px-3 py-2 text-xs text-red-800 transition-colors hover:bg-red-50 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.delete}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </FadeRise>
    {confirmIds && (
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="submission-delete-title"
        aria-describedby="submission-delete-message"
        className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/60 p-4 backdrop-blur-xs"
      >
        <div className="w-full max-w-md border border-hairline bg-bg p-6 shadow-xl">
          <h3 id="submission-delete-title" className="text-base font-medium text-ink">
            {t.deleteConfirmTitle}
          </h3>
          <p id="submission-delete-message" className="mt-3 text-sm leading-relaxed text-ink-body">
            {t.deleteConfirmMessage.replace("{count}", String(confirmIds.length))}
          </p>
          <p className="mt-2 text-xs text-red-800">{t.deleteWarning}</p>
          {confirmIds.length > 400 && (
            <p role="alert" className="mt-3 text-xs text-red-800">{t.deleteTooMany}</p>
          )}
          {deleteError && <p role="alert" className="mt-3 text-xs text-red-800">{deleteError}</p>}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                if (deleting) return;
                setConfirmIds(null);
                setDeleteError(null);
              }}
              disabled={deleting}
              className="min-h-10 border border-hairline px-4 py-2 text-xs text-ink hover:border-ink disabled:opacity-50"
            >
              {t.cancelDelete}
            </button>
            <button
              type="button"
              onClick={confirmDeletion}
              disabled={deleting || confirmIds.length > 400}
              className="inline-flex min-h-10 items-center gap-2 bg-red-800 px-4 py-2 text-xs text-white hover:bg-red-900 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {deleting ? t.deleting : t.confirmDelete}
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
