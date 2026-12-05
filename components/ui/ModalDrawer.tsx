"use client";

import { useEffect, type ReactNode } from "react";
import { BoxIcon } from "@/components/ui/BoxIcon";

interface ModalDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  children: ReactNode;
}

export function ModalDrawer({
  open,
  onClose,
  title,
  closeLabel,
  children,
}: ModalDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-scrim/65 p-0 backdrop-blur-xs motion-safe:animate-[backdrop-fade_0.25s_ease-out_both] sm:items-center sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-hairline bg-bg text-ink shadow-xl motion-safe:animate-[modal-rise_0.38s_cubic-bezier(0.16,1,0.3,1)_both]"
      >
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-hairline bg-bg/95 px-6 py-4 backdrop-blur-md">
          <p className="truncate font-mono text-xs text-sage">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-hairline text-ink transition-colors hover:border-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage"
          >
            <BoxIcon name="x" className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
