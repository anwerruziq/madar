"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";
import type { Locale } from "@/types/cms";
import { getUi } from "@/lib/i18n/ui";
import { captureUtmParams, trackEvent } from "@/lib/analytics";

const CONSENT_KEY = "madarec_cookie_consent";
const DEFAULT_GTM_ID = "GTM-P8LBMVT4";
const DEFAULT_GA4_ID = "G-KFXFPNE6C8";

interface TrackingScriptsProps {
  locale: Locale;
}

function RouteAnalyticsWatcher({
  locale,
  consentGranted,
  gtmActive,
}: {
  locale: Locale;
  consentGranted: boolean;
  gtmActive: boolean;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedRef = useRef<string>("");

  useEffect(() => {
    captureUtmParams();
  }, [pathname, searchParams]);

  useEffect(() => {
    if (!consentGranted || typeof window === "undefined") return;
    window.__madarecGtmActive = gtmActive;

    const searchStr = searchParams?.toString() ?? "";
    const routeKey = `${pathname}?${searchStr}`;
    if (lastTrackedRef.current === routeKey) return;
    lastTrackedRef.current = routeKey;

    trackEvent("page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
      locale,
    });
  }, [consentGranted, gtmActive, pathname, searchParams, locale]);

  return null;
}

export function TrackingScripts({ locale }: TrackingScriptsProps) {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || DEFAULT_GTM_ID;
  const ga4Id = process.env.NEXT_PUBLIC_GA4_ID?.trim() || DEFAULT_GA4_ID;
  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  const tiktokPixelId = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID?.trim();
  const snapPixelId = process.env.NEXT_PUBLIC_SNAPCHAT_PIXEL_ID?.trim();

  // Manage GA4 inside GTM when GTM is configured to prevent double-loading GA4.
  const useDirectGa4Fallback = !gtmId && Boolean(ga4Id);
  const hasAnyTracker = Boolean(gtmId || ga4Id || metaPixelId || tiktokPixelId || snapPixelId);
  const [consent, setConsent] = useState<"unknown" | "granted" | "denied">("unknown");

  useEffect(() => {
    captureUtmParams();
    if (!hasAnyTracker || typeof window === "undefined") return;
    const saved = window.localStorage.getItem(CONSENT_KEY);
    if (saved === "granted" || saved === "denied") {
      setConsent(saved);
    }
  }, [hasAnyTracker]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (consent === "granted" || consent === "denied") {
      window.dataLayer = window.dataLayer || [];
      window.gtag =
        window.gtag ||
        function gtag() {
          // eslint-disable-next-line prefer-rest-params
          window.dataLayer?.push(arguments as unknown as Record<string, unknown>);
        };
      const state = consent === "granted" ? "granted" : "denied";
      window.gtag("consent", "update", {
        analytics_storage: state,
        ad_storage: state,
        ad_user_data: state,
        ad_personalization: state,
      });
    }
  }, [consent]);

  const handleConsent = (choice: "granted" | "denied") => {
    setConsent(choice);
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // Ignore storage failures
    }
  };

  if (!hasAnyTracker) {
    return null;
  }

  const ui = getUi(locale).consent;

  return (
    <>
      <Suspense fallback={null}>
        <RouteAnalyticsWatcher
          locale={locale}
          consentGranted={consent === "granted"}
          gtmActive={Boolean(gtmId)}
        />
      </Suspense>

      {consent === "granted" && gtmId && (
        <Script id="madarec-gtm" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});window.__madarecGtmActive=true;window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});(function(w,d,s,l,i){var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      )}

      {consent === "granted" && (
        <>
          {useDirectGa4Fallback && ga4Id && (
            <>
              <Script
                src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
                strategy="afterInteractive"
              />
              <Script id="madarec-ga4" strategy="afterInteractive">
                {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}',{send_page_view:false});`}
              </Script>
            </>
          )}

          {metaPixelId && (
            <Script id="madarec-meta-pixel" strategy="afterInteractive">
              {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`}
            </Script>
          )}

          {tiktokPixelId && (
            <Script id="madarec-tiktok-pixel" strategy="afterInteractive">
              {`!function (w, d, t) {w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${tiktokPixelId}');ttq.page();}(window, document, 'ttq');`}
            </Script>
          )}

          {snapPixelId && (
            <Script id="madarec-snap-pixel" strategy="afterInteractive">
              {`(function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function(){a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};a.queue=[];var s='script';var r=t.createElement(s);r.async=!0;r.src=n;var u=t.getElementsByTagName(s)[0];u.parentNode.insertBefore(r,u);})(window,document,'https://sc-static.net/scevent.min.js');snaptr('init','${snapPixelId}');snaptr('track','PAGE_VIEW');`}
            </Script>
          )}
        </>
      )}

      {consent === "unknown" && (
        <aside
          role="dialog"
          aria-live="polite"
          className="fixed inset-x-4 bottom-4 z-[100] mx-auto flex max-w-2xl flex-col items-start justify-between gap-4 border border-hairline bg-bg/95 p-4 shadow-sm backdrop-blur-md sm:flex-row sm:items-center"
        >
          <p className="text-xs leading-relaxed text-ink-body">{ui.message}</p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => handleConsent("denied")}
              className="border border-hairline px-3 py-1.5 font-mono text-xs text-muted transition-colors hover:border-ink hover:text-ink"
            >
              {ui.decline}
            </button>
            <button
              type="button"
              onClick={() => handleConsent("granted")}
              className="bg-ink px-4 py-1.5 font-mono text-xs text-bg transition-colors hover:bg-olive"
            >
              {ui.accept}
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
