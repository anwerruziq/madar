"use client";

export type TrackingEventName =
  | "page_view"
  | "whatsapp_click"
  | "phone_click"
  | "email_click"
  | "contact_form_submit"
  | "project_inquiry_submit"
  | "main_cta_click"
  | "service_view"
  | "project_view"
  | "service_request"
  | "contact_start"
  | "contact_complete";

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
const FIRST_TOUCH_KEY = "madarec_first_touch";
const LAST_TOUCH_KEY = "madarec_last_touch";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "ttclid",
  "ScCid",
  "sccid",
] as const;

export function normalizePlatformName(
  source?: string,
  medium?: string,
  clickIds?: { gclid?: string; fbclid?: string; ttclid?: string; scCid?: string }
): string {
  const s = (source || "").toLowerCase().trim();
  const m = (medium || "").toLowerCase().trim();
  if (clickIds?.gclid) return "Google Ads";
  if (clickIds?.fbclid || s.includes("facebook") || s === "fb") return "Facebook";
  if (clickIds?.ttclid || s.includes("tiktok")) return "TikTok";
  if (clickIds?.scCid || s.includes("snapchat") || s === "snap") return "Snapchat";
  if (s.includes("instagram") || s === "ig") return "Instagram";
  if (s.includes("whatsapp") || s === "wa") return "WhatsApp";
  if (s.includes("linkedin")) return "LinkedIn";
  if (s.includes("youtube") || s === "yt") return "YouTube";
  if (s.includes("telegram") || s === "tg") return "Telegram";
  if (s === "x" || s.includes("twitter") || s === "t.co") return "X";
  if (s.includes("pinterest")) return "Pinterest";
  if (s.includes("reddit")) return "Reddit";
  if (s.includes("google") && (m.includes("cpc") || m.includes("ppc") || m.includes("paid"))) return "Google Ads";
  if (s.includes("google")) return "Google Search";
  if (s.includes("bing")) return "Bing";
  if (m === "email" || s.includes("email") || s.includes("newsletter")) return "Email";
  if (!s && (!m || m === "(none)")) return "Direct";
  if (m === "referral") return "Referral";
  return source || "Direct";
}

export function getAttributionForSubmission(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const consent = window.localStorage.getItem("madarec_cookie_consent");
    if (consent !== "granted") return {};
    const firstRaw = window.localStorage.getItem(FIRST_TOUCH_KEY);
    const lastRaw = window.localStorage.getItem(LAST_TOUCH_KEY);
    const first = firstRaw ? (JSON.parse(firstRaw) as Record<string, string>) : {};
    const last = lastRaw ? (JSON.parse(lastRaw) as Record<string, string>) : {};
    const active = Object.keys(last).length > 0 ? last : first;
    const scCid = active.ScCid || active.sccid;
    const platform = normalizePlatformName(active.utm_source, active.utm_medium, {
      gclid: active.gclid,
      fbclid: active.fbclid,
      ttclid: active.ttclid,
      scCid,
    });
    return {
      platform,
      ...(active.utm_source ? { source: active.utm_source } : {}),
      ...(active.utm_medium ? { medium: active.utm_medium } : {}),
      ...(active.utm_campaign ? { campaign: active.utm_campaign } : {}),
      ...(active.utm_content ? { content: active.utm_content } : {}),
      ...(active.utm_term ? { term: active.utm_term } : {}),
      ...(active.landingPage ? { landingPage: active.landingPage } : {}),
      submissionPage: window.location.pathname,
      ...(active.referrer ? { referrer: active.referrer } : {}),
      ...(active.gclid ? { gclid: active.gclid } : {}),
      ...(active.fbclid ? { fbclid: active.fbclid } : {}),
      ...(active.ttclid ? { ttclid: active.ttclid } : {}),
      ...(scCid ? { scCid } : {}),
      ...(first.utm_source ? { firstTouchSource: first.utm_source } : {}),
      ...(first.utm_campaign ? { firstTouchCampaign: first.utm_campaign } : {}),
    };
  } catch {
    return {};
  }
}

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
      const touchPayload = {
        ...captured,
        landingPage: window.location.pathname,
        ...(document.referrer ? { referrer: document.referrer.slice(0, 200) } : {}),
      };
      if (!window.localStorage.getItem(FIRST_TOUCH_KEY)) {
        window.localStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify(touchPayload));
      }
      window.localStorage.setItem(LAST_TOUCH_KEY, JSON.stringify(touchPayload));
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
        service_view: "ViewContent",
        project_view: "ViewContent",
        service_request: "Lead",
        contact_start: "InitiateCheckout",
        contact_complete: "Lead",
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
        service_view: "ViewContent",
        project_view: "ViewContent",
        service_request: "SubmitForm",
        contact_start: "ClickButton",
        contact_complete: "CompleteRegistration",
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
        service_view: "VIEW_CONTENT",
        project_view: "VIEW_CONTENT",
        service_request: "SIGN_UP",
        contact_start: "START_CHECKOUT",
        contact_complete: "SIGN_UP",
      };
      window.snaptr("track", snapMap[eventName], { custom_event: eventName, ...payload });
    }
  } catch {
    // Tracking must never break user interactions
  }
}
