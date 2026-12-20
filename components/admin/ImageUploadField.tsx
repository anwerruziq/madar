"use client";

import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import {
  deleteImageFromStorage,
  uploadImageToStorage,
  type UploadImageOptions,
} from "@/lib/supabase/storage";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  folder: UploadImageOptions["folder"];
  onChange: (url: string) => void;
}

function getStorageErrorMessage(error: unknown, action: "upload" | "delete"): string {
  const code = error instanceof Error ? error.message : "";
  const messages: Record<string, string> = {
    FIREBASE_NOT_CONFIGURED: "تعذر تهيئة جلسة المدير.",
    ADMIN_AUTH_REQUIRED: "انتهت جلسة المدير. سجّل الدخول مرة أخرى.",
    SUPABASE_NOT_CONFIGURED: "Supabase Storage غير مُهيأ في بيئة الخادم.",
    UNSUPPORTED_IMAGE_TYPE: "يُسمح فقط بصور JPG أو PNG أو WEBP أو AVIF.",
    IMAGE_TOO_LARGE: "حجم الصورة يتجاوز الحد المسموح وهو 10 MB.",
    SUPABASE_UPLOAD_FAILED: "فشل رفع الصورة إلى Supabase Storage.",
    SUPABASE_DELETE_FAILED: "فشل حذف الصورة من Supabase Storage.",
    UPLOAD_NETWORK_FAILED: "تعذر الاتصال بخدمة رفع Supabase.",
  };
  return messages[code] || (action === "upload" ? "فشل رفع الصورة إلى Supabase Storage." : "فشل حذف الصورة من Supabase Storage.");
}

export function ImageUploadField({
  label,
  value,
  folder,
  onChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [prevValue, setPrevValue] = useState(value);

  // Reset the broken-image flag whenever the stored URL changes.
  if (value !== prevValue) {
    setPrevValue(value);
    setPreviewFailed(false);
  }

  const handleFile = async (file?: File) => {
    if (!file) return;
    const previousValue = value;
    setError("");
    setProgress(0);
    try {
      const url = await uploadImageToStorage({
        folder,
        file,
        onProgress: (pct) => setProgress(pct),
      });
      onChange(url);
      if (previousValue && previousValue !== url) {
        try {
          await deleteImageFromStorage(previousValue);
        } catch {
          setError("تم رفع الصورة الجديدة، لكن تعذر تنظيف الصورة السابقة.");
        }
      }
    } catch (err) {
      setError(getStorageErrorMessage(err, "upload"));
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = async () => {
    if (!value) return;
    setError("");
    setDeleting(true);
    try {
      await deleteImageFromStorage(value);
      onChange("");
    } catch (err) {
      setError(getStorageErrorMessage(err, "delete"));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-ink">{label}</label>

      <div className="flex flex-col gap-3 border border-hairline bg-bg p-3 sm:flex-row sm:items-center">
        {value && !previewFailed ? (
          <div className="relative h-20 w-28 shrink-0 overflow-hidden border border-hairline bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
              onError={() => setPreviewFailed(true)}
            />
            <button
              type="button"
              onClick={handleRemove}
              disabled={deleting}
              aria-label="إزالة الصورة"
              className="absolute end-1 top-1 inline-flex h-5 w-5 items-center justify-center bg-ink/80 text-bg hover:bg-red-700"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="flex h-20 w-28 shrink-0 items-center justify-center border border-dashed border-hairline bg-surface px-1 text-center text-[0.7rem] text-muted">
            {value ? "تعذر تحميل الصورة" : "لا توجد صورة"}
          </div>
        )}

        <div className="flex-1 space-y-2">
          <input
            type="text"
            dir="ltr"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... أو /images/..."
            className="w-full border border-hairline bg-surface px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={progress !== null}
              className="inline-flex items-center gap-2 border border-ink px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-ink hover:text-bg disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{progress !== null ? `جاري الرفع ${progress}%` : "رفع صورة إلى Supabase Storage"}</span>
            </button>
          </div>

          {progress !== null && (
            <div className="h-1.5 w-full overflow-hidden bg-surface">
              <div
                className="h-full bg-sage transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {error && <p className="text-xs text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  );
}
