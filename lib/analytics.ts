"use client";

export type TrackingEventName =
  | "page_view"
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
    __madarecGtmActive?: boolean;
  }
}

const UTM_STORAGE_KEY = "madarec_utm_params";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "ttclid",
] as const;

const recentEvents = new Map<string, number>();
const DUPLICATE_WINDOW_MS = 800;

export function captureUtmParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const search = new URLSearchParams(window.location.search);
    const captured: Record<string, string> = {};
    for (const key of UTM_KEYS) {
      const val = search.get(key)?.trim();
      if (val) captured[key] = val.slice(0, 200);
    }

    if (Object.keys(captured).length > 0) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(captured));
      return captured;
    }

    const existing = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return existing ? (JSON.parse(existing) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function getStoredUtmParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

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

    const utmParams = getStoredUtmParams();
    const payload = { ...utmParams, ...(params ?? {}) };

    // When GTM is active, push structured events solely to dataLayer so GTM manages GA4 without duplicates.
    if (window.__madarecGtmActive) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: eventName, ...payload });
    } else if (typeof window.gtag === "function") {
      window.gtag("event", eventName, payload);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...payload });
    }

    if (eventName === "page_view") {
      return;
    }

    if (typeof window.fbq === "function") {
      const fbMap: Record<Exclude<TrackingEventName, "page_view">, string> = {
        whatsapp_click: "Contact",
        phone_click: "Contact",
        email_click: "Contact",
        contact_form_submit: "Lead",
        project_inquiry_submit: "SubmitApplication",
        main_cta_click: "ViewContent",
      };
      window.fbq("track", fbMap[eventName], { custom_event: eventName, ...payload });
    }

    if (window.ttq && typeof window.ttq.track === "function") {
      const ttMap: Record<Exclude<TrackingEventName, "page_view">, string> = {
        whatsapp_click: "Contact",
        phone_click: "Contact",
        email_click: "Contact",
        contact_form_submit: "SubmitForm",
        project_inquiry_submit: "SubmitForm",
        main_cta_click: "ClickButton",
      };
      window.ttq.track(ttMap[eventName], { custom_event: eventName, ...payload });
    }

    if (typeof window.snaptr === "function") {
      const snapMap: Record<Exclude<TrackingEventName, "page_view">, string> = {
        whatsapp_click: "SIGN_UP",
        phone_click: "SIGN_UP",
        email_click: "SIGN_UP",
        contact_form_submit: "SIGN_UP",
        project_inquiry_submit: "SIGN_UP",
        main_cta_click: "PAGE_VIEW",
      };
      window.snaptr("track", snapMap[eventName], { custom_event: eventName, ...payload });
    }
  } catch {
    // Tracking must never break user interactions
  }
}
