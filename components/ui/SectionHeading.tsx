import { ScrollReveal } from "./ScrollReveal";

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title?: string;
  description?: string;
  dark?: boolean;
  children?: React.ReactNode;
}

export function SectionHeading({
  title,
  description,
  dark = false,
  children,
}: SectionHeadingProps) {
  return (
    <div className="w-full">
      <div className="flex items-center gap-4">
        <span
          data-gsap-rule="true"
          className={`h-px flex-1 ${dark ? "bg-on-band/20" : "bg-hairline"}`}
        />
        {children}
      </div>

      {title && (
        <ScrollReveal type="line">
          <h2
            className={`mt-6 max-w-3xl t-section font-medium tracking-[-0.025em] ${
              dark ? "text-on-band" : "text-ink"
            }`}
          >
            {title}
          </h2>
        </ScrollReveal>
      )}

      {description && (
        <ScrollReveal delayMs={80}>
          <p
            className={`mt-5 max-w-2xl text-base leading-relaxed sm:text-lg ${
              dark ? "text-on-band/75" : "text-muted"
            }`}
          >
            {description}
          </p>
        </ScrollReveal>
      )}
    </div>
  );
}
