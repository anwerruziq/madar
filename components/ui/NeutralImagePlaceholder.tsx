import { BoxIcon } from "@/components/ui/BoxIcon";
import type { Locale } from "@/types/cms";

interface NeutralImagePlaceholderProps {
  locale: Locale;
  label?: string;
  dark?: boolean;
  className?: string;
}

export function NeutralImagePlaceholder({
  locale,
  label,
  dark = false,
  className = "",
}: NeutralImagePlaceholderProps) {
  const defaultHint =
    locale === "ar" ? "مساحة صورة قابلة للتعديل" : "Configurable image slot";

  return (
    <div
      aria-label={label || defaultHint}
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-6 text-center ${
        dark
          ? "bg-band text-on-band/70"
          : "border border-hairline/80 bg-surface text-muted"
      } ${className}`}
    >
      {/* Subtle architectural crosshair geometry */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 140"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        preserveAspectRatio="none"
      >
        <line x1="0" y1="0" x2="200" y2="140" stroke="currentColor" strokeWidth="0.5" />
        <line x1="200" y1="0" x2="0" y2="140" stroke="currentColor" strokeWidth="0.5" />
        <rect x="24" y="18" width="152" height="104" stroke="currentColor" strokeWidth="0.5" />
      </svg>

      <BoxIcon
        name="image"
        className={`relative z-10 h-7 w-7 ${dark ? "text-olive" : "text-olive/80"}`}
      />
      <span className="relative z-10 mt-3 max-w-[220px] font-mono text-[0.7rem] leading-relaxed">
        {label || defaultHint}
      </span>
    </div>
  );
}
