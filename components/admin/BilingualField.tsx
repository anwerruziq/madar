"use client";

import type { LocalizedText } from "@/types/cms";

interface BilingualFieldProps {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
}

export function BilingualField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
}: BilingualFieldProps) {
  return (
    <div className="space-y-2 border border-hairline bg-bg p-3">
      <p className="text-xs font-medium text-ink">{label}</p>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <span className="mb-1 block font-mono text-[0.68rem] text-sage">العربية</span>
          {multiline ? (
            <textarea
              dir="rtl"
              rows={rows}
              value={value.ar}
              onChange={(e) => onChange({ ...value, ar: e.target.value })}
              className="w-full border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none"
            />
          ) : (
            <input
              type="text"
              dir="rtl"
              value={value.ar}
              onChange={(e) => onChange({ ...value, ar: e.target.value })}
              className="w-full border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none"
            />
          )}
        </div>
        <div>
          <span className="mb-1 block font-mono text-[0.68rem] text-sage">English</span>
          {multiline ? (
            <textarea
              dir="ltr"
              rows={rows}
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className="w-full border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none"
            />
          ) : (
            <input
              type="text"
              dir="ltr"
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              className="w-full border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none"
            />
          )}
        </div>
      </div>
    </div>
  );
}
