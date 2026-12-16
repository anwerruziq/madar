import type { ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  type?: "rise" | "line";
  delayMs?: number;
}

export function ScrollReveal({
  children,
  className = "",
  type = "rise",
  delayMs = 0,
}: ScrollRevealProps) {
  return (
    <div
      data-gsap-reveal={type === "rise" ? "true" : undefined}
      data-gsap-image={type === "line" ? "true" : undefined}
      data-gsap-delay={delayMs > 0 ? String(delayMs) : undefined}
      className={className}
    >
      {children}
    </div>
  );
}
