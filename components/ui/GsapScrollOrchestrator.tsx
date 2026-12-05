"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Locale } from "@/types/cms";

gsap.registerPlugin(ScrollTrigger);

interface GsapScrollOrchestratorProps {
  locale: Locale;
}

export function GsapScrollOrchestrator({ locale }: GsapScrollOrchestratorProps) {
  useEffect(() => {
    const isRtl = locale === "ar";
    const mm = gsap.matchMedia();
    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    let tickerFn: (() => void) | undefined;

    const getElementDelay = (el: Element): number => {
      const raw = Number(el.getAttribute("data-gsap-delay") || 0);
      if (!Number.isFinite(raw) || raw <= 0) return 0;
      return Math.min(raw / 1000, 0.36);
    };

    const ctx = gsap.context(() => {
      mm.add(
        {
          isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          isMobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { isDesktop } = context.conditions ?? {};
          // Match msp.sa/ar reveal-rise (translateY(28px) -> none, 0.9s, cubic-bezier(0.16,1,0.3,1))
          const shiftY = isDesktop ? 28 : 20;
          const revealDuration = isDesktop ? 0.9 : 0.7;

          // 1. Scroll-triggered section & card reveals (msp.sa/ar .reveal -> .is-visible)
          const revealEls = gsap.utils.toArray<HTMLElement>("[data-gsap-reveal]");
          const offscreenReveals: HTMLElement[] = [];

          for (const el of revealEls) {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
              gsap.fromTo(
                el,
                { opacity: 0, y: shiftY },
                {
                  opacity: 1,
                  y: 0,
                  duration: revealDuration,
                  delay: getElementDelay(el),
                  ease: "expo.out",
                  overwrite: "auto",
                  clearProps: "transform",
                }
              );
            } else {
              gsap.set(el, { opacity: 0, y: rect.top >= window.innerHeight * 0.9 ? shiftY : 0 });
              offscreenReveals.push(el);
            }
          }

          const animateRevealBatch = (batch: Element[]) => {
            const staggerVal = batch.length > 6 ? 0.025 : isDesktop ? 0.09 : 0.06;
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: revealDuration,
              delay: (_index: number, target: Element) => getElementDelay(target),
              stagger: staggerVal,
              ease: "expo.out",
              overwrite: "auto",
              clearProps: "transform",
            });
          };

          if (offscreenReveals.length > 0) {
            ScrollTrigger.batch(offscreenReveals, {
              batchMax: 6,
              start: "top 95%",
              end: "bottom 5%",
              onEnter: (batch) => animateRevealBatch(batch),
              onEnterBack: (batch) => animateRevealBatch(batch),
              onLeave: (batch) => {
                gsap.set(batch, { opacity: 0, y: -shiftY * 0.7 });
              },
              onLeaveBack: (batch) => {
                gsap.set(batch, { opacity: 0, y: shiftY });
              },
            });
          }

          // 2. Top-down Curtain Wipe Reveal from nothing (opacity 0, inset(0 0 100% 0) -> inset(0 0 0% 0))
          const imageEls = gsap.utils.toArray<HTMLElement>("[data-gsap-image]");
          const offscreenImages: HTMLElement[] = [];

          for (const el of imageEls) {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
              gsap.fromTo(
                el,
                {
                  opacity: 0,
                  scale: isDesktop ? 1.04 : 1.025,
                  clipPath: "inset(0% 0% 100% 0%)",
                },
                {
                  opacity: 1,
                  scale: 1,
                  clipPath: "inset(0% 0% 0% 0%)",
                  duration: isDesktop ? 1.0 : 0.9,
                  delay: getElementDelay(el),
                  ease: "power3.out",
                  overwrite: "auto",
                  clearProps: "transform,clipPath",
                }
              );
            } else {
              gsap.set(el, {
                opacity: 0,
                scale: isDesktop ? 1.04 : 1.025,
                clipPath: "inset(0% 0% 100% 0%)",
              });
              offscreenImages.push(el);
            }
          }

          const animateImageBatch = (batch: Element[]) => {
            gsap.to(batch, {
              opacity: 1,
              scale: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: isDesktop ? 1.0 : 0.95,
              stagger: batch.length > 4 ? 0.04 : 0.1,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "transform,clipPath",
            });
          };

          if (offscreenImages.length > 0) {
            ScrollTrigger.batch(offscreenImages, {
              batchMax: 4,
              start: "top 90%",
              end: "bottom 10%",
              onEnter: (batch) => animateImageBatch(batch),
              onEnterBack: (batch) => animateImageBatch(batch),
              onLeave: (batch) => {
                gsap.set(batch, {
                  opacity: 0,
                  scale: isDesktop ? 1.04 : 1.025,
                  clipPath: "inset(0% 0% 100% 0%)",
                });
              },
              onLeaveBack: (batch) => {
                gsap.set(batch, {
                  opacity: 0,
                  scale: isDesktop ? 1.04 : 1.025,
                  clipPath: "inset(0% 0% 100% 0%)",
                });
              },
            });
          }

          // Rescue any element currently inside or passed the viewport if GSAP batch lagged on fast jumps
          let scrollSweepTimer: ReturnType<typeof setTimeout> | undefined;
          const ensureVisibleAfterScroll = () => {
            const vh = window.innerHeight;
            for (const el of revealEls) {
              const r = el.getBoundingClientRect();
              const inView = r.bottom > 0 && r.top < vh * 0.98;
              if (inView && parseFloat(getComputedStyle(el).opacity) < 0.95) {
                gsap.to(el, {
                  opacity: 1,
                  y: 0,
                  duration: 0.45,
                  ease: "power2.out",
                  overwrite: "auto",
                  clearProps: "transform",
                });
              }
            }
            for (const el of imageEls) {
              const r = el.getBoundingClientRect();
              const inView = r.bottom > 0 && r.top < vh * 0.98;
              const cp = getComputedStyle(el).clipPath;
              if (inView && (parseFloat(getComputedStyle(el).opacity) < 0.95 || (cp && cp.includes("100%")))) {
                gsap.to(el, {
                  opacity: 1,
                  scale: 1,
                  clipPath: "inset(0% 0% 0% 0%)",
                  duration: 0.5,
                  ease: "power2.out",
                  overwrite: "auto",
                  clearProps: "transform,clipPath",
                });
              }
            }
          };

          const onNativeScroll = () => {
            if (scrollSweepTimer) clearTimeout(scrollSweepTimer);
            scrollSweepTimer = setTimeout(ensureVisibleAfterScroll, 140);
          };

          window.addEventListener("scroll", onNativeScroll, { passive: true });
          ScrollTrigger.addEventListener("scrollEnd", ensureVisibleAfterScroll);

          // 3. Architectural divider horizontal wipe (KAZE animation-line / line-counting)
          const rules = gsap.utils.toArray<HTMLElement>("[data-gsap-rule]");
          for (const rule of rules) {
            const rect = rule.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.92) {
              gsap.set(rule, { scaleX: 1, transformOrigin: isRtl ? "right center" : "left center" });
            } else {
              gsap.fromTo(
                rule,
                { scaleX: 0, transformOrigin: isRtl ? "right center" : "left center" },
                {
                  scaleX: 1,
                  duration: 0.85,
                  ease: "power2.out",
                  scrollTrigger: {
                    trigger: rule,
                    start: "top 92%",
                    once: true,
                  },
                }
              );
            }
          }

          // 4. Desktop-only ultra-restrained parallax & KAZE track image scrub
          if (isDesktop) {
            const parallaxEls = gsap.utils.toArray<HTMLElement>("[data-gsap-parallax]");
            for (const el of parallaxEls) {
              gsap.fromTo(
                el,
                { yPercent: -5 },
                {
                  yPercent: 5,
                  ease: "none",
                  scrollTrigger: {
                    trigger: el.parentElement ?? el,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.6,
                  },
                }
              );
            }

            const scrubImages = gsap.utils.toArray<HTMLElement>("[data-gsap-image-scrub]");
            for (const el of scrubImages) {
              gsap.fromTo(
                el,
                { scale: 1.045 },
                {
                  scale: 1,
                  ease: "none",
                  scrollTrigger: {
                    trigger: el.parentElement ?? el,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.7,
                  },
                }
              );
            }
          }

          // 5. KAZE Philosophy scroll-reactive bend line + inertial rotating blocks (#philosophy)
          const philosophyPath = document.querySelector<SVGPathElement>("[data-gsap-philosophy-line]");
          const philosophyBlocks = gsap.utils.toArray<HTMLElement>("[data-gsap-philosophy-block]");
          const philosophySection = document.getElementById("philosophy");

          if ((philosophyPath || philosophyBlocks.length > 0) && philosophySection) {
            const straightD = "M12,0 Q12,90 12,180";
            const rightD = "M12,0 Q38,90 12,180";
            const leftD = "M12,0 Q-14,90 12,180";
            let lastDir = 0;
            let rotationVelocity = 0;
            const rotationSpeed = 70;
            const rotationRange = 1420;
            const friction = 0.96;

            const blockStates = philosophyBlocks.map((el) => {
              const baseAngle = parseFloat(el.getAttribute("data-angle") || "0") || 0;
              gsap.set(el, { rotation: baseAngle, transformOrigin: "50% 100%" });
              return { el, baseAngle, currentAngle: baseAngle };
            });

            ScrollTrigger.create({
              trigger: philosophySection,
              start: "top bottom",
              end: "bottom top",
              onUpdate: (self) => {
                rotationVelocity = self.direction * rotationSpeed;

                if (philosophyPath && self.direction !== lastDir) {
                  lastDir = self.direction;
                  gsap.to(philosophyPath, {
                    duration: 0.45,
                    overwrite: "auto",
                    attr: { d: self.direction === 1 ? rightD : leftD },
                    ease: "power2.out",
                  });
                }

                if (settleTimer) clearTimeout(settleTimer);
                settleTimer = setTimeout(() => {
                  if (philosophyPath) {
                    gsap.to(philosophyPath, {
                      duration: 0.55,
                      overwrite: "auto",
                      attr: { d: straightD },
                      ease: "power2.inOut",
                    });
                  }
                  lastDir = 0;
                }, 120);
              },
            });

            if (blockStates.length > 0) {
              tickerFn = () => {
                if (Math.abs(rotationVelocity) < 0.05) {
                  rotationVelocity = 0;
                  return;
                }
                const dt = gsap.ticker.deltaRatio(60) / 60;
                for (const item of blockStates) {
                  let offset = item.currentAngle - item.baseAngle;
                  offset = gsap.utils.clamp(
                    -rotationRange,
                    rotationRange,
                    offset + rotationVelocity * dt
                  );
                  item.currentAngle = item.baseAngle + offset;
                  gsap.set(item.el, { rotation: item.currentAngle });
                }
                rotationVelocity *= Math.pow(friction, dt * 60);
              };
              gsap.ticker.add(tickerFn);
            }
          }

          return () => {
            if (scrollSweepTimer) clearTimeout(scrollSweepTimer);
            window.removeEventListener("scroll", onNativeScroll);
            ScrollTrigger.removeEventListener("scrollEnd", ensureVisibleAfterScroll);
          };
        }
      );

      // Fallback when prefers-reduced-motion: reduce is active
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(
          "[data-gsap-reveal], [data-gsap-image], [data-gsap-rule], [data-gsap-parallax], [data-gsap-image-scrub]",
          {
            clearProps: "all",
            opacity: 1,
            scale: 1,
            scaleX: 1,
            y: 0,
          }
        );
      });

      ScrollTrigger.refresh();
    });

    // Fail-safe observer to prevent any element from remaining stuck hidden on fast jumps
    const fallbackTimer = setTimeout(() => {
      const hiddenReveals = document.querySelectorAll<HTMLElement>("[data-gsap-reveal]");
      hiddenReveals.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && parseFloat(getComputedStyle(el).opacity) < 0.1) {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.4, overwrite: "auto", clearProps: "transform" });
        }
      });
    }, 650);

    return () => {
      if (settleTimer) clearTimeout(settleTimer);
      if (tickerFn) gsap.ticker.remove(tickerFn);
      clearTimeout(fallbackTimer);
      ctx.revert();
      mm.revert();
    };
  }, [locale]);

  return null;
}
