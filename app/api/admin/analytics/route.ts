import { NextResponse } from "next/server";
import { BetaAnalyticsDataClient } from "@google-analytics/data";
import type {
  AnalyticsRange,
  Ga4DashboardReport,
  Ga4EventCounts,
} from "@/lib/analyticsTypes";

export const runtime = "nodejs";

const VALID_RANGES = new Set<AnalyticsRange>(["today", "7d", "30d", "90d", "custom"]);
const TRACKED_EVENTS = [
  "whatsapp_click",
  "phone_click",
  "email_click",
  "contact_form_submit",
  "main_cta_click",
] as const;

function getDateRange(range: AnalyticsRange): { startDate: string; endDate: string } {
  switch (range) {
    case "today":
      return { startDate: "today", endDate: "today" };
    case "7d":
      return { startDate: "7daysAgo", endDate: "today" };
    case "90d":
      return { startDate: "90daysAgo", endDate: "today" };
    case "30d":
    default:
      return { startDate: "30daysAgo", endDate: "today" };
  }
}

async function verifyAdminBearerToken(authHeader: string | null): Promise<{
  ok: boolean;
  status: number;
  error: string;
}> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "UNAUTHORIZED" };
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return { ok: false, status: 401, error: "UNAUTHORIZED" };
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (!apiKey || !projectId) {
    return { ok: false, status: 503, error: "FIREBASE_NOT_CONFIGURED" };
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!lookupRes.ok) {
      return { ok: false, status: 401, error: "INVALID_TOKEN" };
    }

    const lookupJson = (await lookupRes.json()) as {
      users?: Array<{ localId?: string; customAttributes?: string }>;
    };
    const user = lookupJson.users?.[0];
    const uid = user?.localId;
    if (!uid) {
      return { ok: false, status: 401, error: "INVALID_TOKEN" };
    }

    if (user.customAttributes) {
      try {
        const claims = JSON.parse(user.customAttributes) as { admin?: boolean };
        if (claims.admin === true) {
          return { ok: true, status: 200, error: "" };
        }
      } catch {
        // Ignore malformed customAttributes and fall back to admins/{uid} check
      }
    }

    const adminDocRes = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        projectId
      )}/databases/(default)/documents/admins/${encodeURIComponent(uid)}`,
      {
        headers: { Authorization: `Bearer ${idToken}` },
      }
    );

    if (!adminDocRes.ok) {
      return { ok: false, status: 403, error: "FORBIDDEN" };
    }

    return { ok: true, status: 200, error: "" };
  } catch {
    return { ok: false, status: 500, error: "AUTH_VERIFICATION_FAILED" };
  }
}

function parseServiceAccountCredentials(rawJson: string): {
  client_email: string;
  private_key: string;
} | null {
  try {
    let cleaned = rawJson.trim();
    if (
      (cleaned.startsWith("'") && cleaned.endsWith("'")) ||
      (cleaned.startsWith('"') && cleaned.endsWith('"'))
    ) {
      cleaned = cleaned.slice(1, -1).trim();
    }
    const parsed = JSON.parse(cleaned) as {
      client_email?: string;
      private_key?: string;
    };
    if (!parsed.client_email || !parsed.private_key) {
      return null;
    }
    return {
      client_email: parsed.client_email,
      private_key: parsed.private_key.replace(/\\n/g, "\n"),
    };
  } catch {
    return null;
  }
}

function numVal(val?: string | null): number {
  const n = Number(val ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export async function GET(request: Request) {
  const authCheck = await verifyAdminBearerToken(request.headers.get("authorization"));
  if (!authCheck.ok) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  const rawServiceAccount = process.env.GA4_SERVICE_ACCOUNT_JSON?.trim();
  const propertyId = process.env.GA4_PROPERTY_ID?.trim();

  if (!rawServiceAccount || !propertyId) {
    return NextResponse.json(
      { error: "ANALYTICS_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const credentials = parseServiceAccountCredentials(rawServiceAccount);
  if (!credentials) {
    return NextResponse.json(
      { error: "INVALID_ANALYTICS_CREDENTIALS" },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawRange = (searchParams.get("range") || "30d") as AnalyticsRange;
  const range: AnalyticsRange = VALID_RANGES.has(rawRange) ? rawRange : "30d";
  const startDateParam = searchParams.get("startDate")?.trim();
  const endDateParam = searchParams.get("endDate")?.trim();
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  const dateRange =
    range === "custom" &&
    startDateParam &&
    endDateParam &&
    dateRegex.test(startDateParam) &&
    dateRegex.test(endDateParam)
      ? { startDate: startDateParam, endDate: endDateParam }
      : getDateRange(range === "custom" ? "30d" : range);
  const property = propertyId.startsWith("properties/")
    ? propertyId
    : `properties/${propertyId}`;

  try {
    const client = new BetaAnalyticsDataClient({ credentials });

    const [
      [summaryRes],
      [trendRes],
      [channelRes],
      [pagesRes],
      [devicesRes],
      [geoRes],
      [eventsRes],
      [campaignRes],
    ] = await Promise.all([
      client.runReport({
        property,
        dateRanges: [dateRange],
        metrics: [
          { name: "activeUsers" },
          { name: "newUsers" },
          { name: "sessions" },
          { name: "screenPageViews" },
        ],
      }),
      client.runReport({
        property,
        dateRanges: [dateRange],
        dimensions: [{ name: "date" }],
        metrics: [
          { name: "activeUsers" },
          { name: "sessions" },
          { name: "screenPageViews" },
        ],
        orderBys: [{ dimension: { dimensionName: "date" } }],
      }),
      client.runReport({
        property,
        dateRanges: [dateRange],
        dimensions: [{ name: "sessionDefaultChannelGroup" }],
        metrics: [{ name: "sessions" }, { name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: 8,
      }),
      client.runReport({
        property,
        dateRanges: [dateRange],
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
        limit: 8,
      }),
      client.runReport({
        property,
        dateRanges: [dateRange],
        dimensions: [{ name: "deviceCategory" }],
        metrics: [{ name: "activeUsers" }, { name: "sessions" }],
        orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
      }),
      client.runReport({
        property,
        dateRanges: [dateRange],
        dimensions: [{ name: "country" }, { name: "city" }],
        metrics: [{ name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
        limit: 8,
      }),
      client.runReport({
        property,
        dateRanges: [dateRange],
        dimensions: [{ name: "eventName" }],
        metrics: [{ name: "eventCount" }],
        dimensionFilter: {
          filter: {
            fieldName: "eventName",
            inListFilter: { values: [...TRACKED_EVENTS] },
          },
        },
      }),
      client.runReport({
        property,
        dateRanges: [dateRange],
        dimensions: [
          { name: "sessionCampaignName" },
          { name: "sessionSource" },
          { name: "sessionMedium" },
        ],
        metrics: [{ name: "activeUsers" }, { name: "sessions" }],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: 15,
      }),
    ]);

    const summaryRow = summaryRes.rows?.[0]?.metricValues ?? [];
    const summary = {
      activeUsers: numVal(summaryRow[0]?.value),
      newUsers: numVal(summaryRow[1]?.value),
      sessions: numVal(summaryRow[2]?.value),
      pageViews: numVal(summaryRow[3]?.value),
    };

    const dailyTrend = (trendRes.rows ?? []).map((row) => {
      const rawDate = row.dimensionValues?.[0]?.value ?? "";
      const label =
        rawDate.length === 8
          ? `${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`
          : rawDate;
      return {
        date: rawDate,
        label,
        activeUsers: numVal(row.metricValues?.[0]?.value),
        sessions: numVal(row.metricValues?.[1]?.value),
        pageViews: numVal(row.metricValues?.[2]?.value),
      };
    });

    const totalChannelSessions = (channelRes.rows ?? []).reduce(
      (acc, r) => acc + numVal(r.metricValues?.[0]?.value),
      0
    );
    const channels = (channelRes.rows ?? []).map((row) => {
      const sessions = numVal(row.metricValues?.[0]?.value);
      return {
        channel: row.dimensionValues?.[0]?.value || "Unassigned",
        sessions,
        activeUsers: numVal(row.metricValues?.[1]?.value),
        sharePct:
          totalChannelSessions > 0
            ? Math.round((sessions / totalChannelSessions) * 100)
            : 0,
      };
    });

    const topPages = (pagesRes.rows ?? []).map((row) => ({
      path: row.dimensionValues?.[0]?.value || "/",
      pageViews: numVal(row.metricValues?.[0]?.value),
      activeUsers: numVal(row.metricValues?.[1]?.value),
    }));

    const devices = (devicesRes.rows ?? []).map((row) => ({
      device: row.dimensionValues?.[0]?.value || "unknown",
      activeUsers: numVal(row.metricValues?.[0]?.value),
      sessions: numVal(row.metricValues?.[1]?.value),
    }));

    const locations = (geoRes.rows ?? []).map((row) => ({
      country: row.dimensionValues?.[0]?.value || "—",
      city: row.dimensionValues?.[1]?.value || "—",
      activeUsers: numVal(row.metricValues?.[0]?.value),
    }));

    const events: Ga4EventCounts = {
      whatsapp_click: 0,
      phone_click: 0,
      email_click: 0,
      contact_form_submit: 0,
      main_cta_click: 0,
    };
    for (const row of eventsRes.rows ?? []) {
      const name = row.dimensionValues?.[0]?.value as keyof Ga4EventCounts | undefined;
      if (name && name in events) {
        events[name] = numVal(row.metricValues?.[0]?.value);
      }
    }

    const campaigns = (campaignRes.rows ?? [])
      .map((row) => {
        const campaign = row.dimensionValues?.[0]?.value ?? "(not set)";
        const source = row.dimensionValues?.[1]?.value ?? "(direct)";
        const medium = row.dimensionValues?.[2]?.value ?? "(none)";
        const s = source.toLowerCase();
        const m = medium.toLowerCase();
        let platform = source;
        if (s.includes("facebook") || s === "fb") platform = "Facebook";
        else if (s.includes("instagram") || s === "ig") platform = "Instagram";
        else if (s.includes("whatsapp")) platform = "WhatsApp";
        else if (s.includes("tiktok")) platform = "TikTok";
        else if (s.includes("snapchat")) platform = "Snapchat";
        else if (s.includes("linkedin")) platform = "LinkedIn";
        else if (s.includes("youtube")) platform = "YouTube";
        else if (s.includes("telegram")) platform = "Telegram";
        else if (s === "x" || s.includes("twitter") || s === "t.co") platform = "X";
        else if (s.includes("google") && (m.includes("cpc") || m.includes("ppc"))) platform = "Google Ads";
        else if (s.includes("google")) platform = "Google Search";
        else if (s.includes("bing")) platform = "Bing";
        else if (s === "(direct)") platform = "Direct";
        return {
          campaign,
          source,
          medium,
          platform,
          activeUsers: numVal(row.metricValues?.[0]?.value),
          sessions: numVal(row.metricValues?.[1]?.value),
        };
      })
      .filter((c) => c.sessions > 0 || c.activeUsers > 0);

    const report: Ga4DashboardReport = {
      range,
      generatedAt: new Date().toISOString(),
      summary,
      dailyTrend,
      channels,
      topPages,
      devices,
      locations,
      campaigns,
      events,
    };

    return NextResponse.json(report, { status: 200 });
  } catch (err) {
    const gaErr = err as { message?: unknown; code?: unknown; status?: unknown; details?: unknown };
    console.error("GA4 Data API query failed:", {
      message: typeof gaErr?.message === "string" ? gaErr.message : "Unknown error",
      code: gaErr?.code ?? null,
      status: gaErr?.status ?? null,
      details: typeof gaErr?.details === "string" ? gaErr.details : null,
    });
    return NextResponse.json(
      { error: "GA4_QUERY_FAILED" },
      { status: 502 }
    );
  }
}
