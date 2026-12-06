"use client";

export type TrackingEventName =
  | "whatsapp_click"
  | "phone_click"
  | "email_click"
  | "contact_form_submit"
  | "project_inquiry_submit"
  | "main_cta_click";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Array<Record<string, unknown>>;
    fbq?: (...args: unknown[]) => void;
    ttq?: { track: (event: string, data?: Record<string, unknown>) => void };
    snaptr?: (...args: unknown[]) => void;
  }
}

const recentEvents = new Map<string, number>();
const DUPLICATE_WINDOW_MS = 800;

export function trackEvent(
  eventName: TrackingEventName,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;

  try {
    const dedupeKey = `${eventName}:${JSON.stringify(params ?? {})}`;
    const now = Date.now();
    const lastFired = recentEvents.get(dedupeKey) ?? 0;
    if (now - lastFired < DUPLICATE_WINDOW_MS) {
      return;
    }
    recentEvents.set(dedupeKey, now);

    if (typeof window.gtag === "function") {
      // gtag pushes to dataLayer internally; avoid pushing a duplicate entry directly.
      window.gtag("event", eventName, params ?? {});
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...(params ?? {}) });
    }

    if (typeof window.fbq === "function") {
      const fbMap: Record<TrackingEventName, string> = {
        whatsapp_click: "Contact",
        phone_click: "Contact",
        email_click: "Contact",
        contact_form_submit: "Lead",
        project_inquiry_submit: "SubmitApplication",
        main_cta_click: "ViewContent",
      };
      window.fbq("track", fbMap[eventName], { custom_event: eventName, ...(params ?? {}) });
    }

    if (window.ttq && typeof window.ttq.track === "function") {
      const ttMap: Record<TrackingEventName, string> = {
        whatsapp_click: "Contact",
        phone_click: "Contact",
        email_click: "Contact",
        contact_form_submit: "SubmitForm",
        project_inquiry_submit: "SubmitForm",
        main_cta_click: "ClickButton",
      };
      window.ttq.track(ttMap[eventName], { custom_event: eventName, ...(params ?? {}) });
    }

    if (typeof window.snaptr === "function") {
      const snapMap: Record<TrackingEventName, string> = {
        whatsapp_click: "SIGN_UP",
        phone_click: "SIGN_UP",
        email_click: "SIGN_UP",
        contact_form_submit: "SIGN_UP",
        project_inquiry_submit: "SIGN_UP",
        main_cta_click: "PAGE_VIEW",
      };
      window.snaptr("track", snapMap[eventName], { custom_event: eventName, ...(params ?? {}) });
    }
  } catch {
    // Tracking must never break user interactions
  }
}
