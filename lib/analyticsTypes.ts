export type AnalyticsRange = "today" | "7d" | "30d" | "90d" | "custom";

export interface Ga4CampaignRow {
  campaign: string;
  source: string;
  medium: string;
  platform: string;
  activeUsers: number;
  sessions: number;
}

export interface Ga4DailyPoint {
  date: string;
  label: string;
  activeUsers: number;
  sessions: number;
  pageViews: number;
}

export interface Ga4ChannelRow {
  channel: string;
  sessions: number;
  activeUsers: number;
  sharePct: number;
}

export interface Ga4PageRow {
  path: string;
  pageViews: number;
  activeUsers: number;
}

export interface Ga4DeviceRow {
  device: string;
  activeUsers: number;
  sessions: number;
}

export interface Ga4GeoRow {
  country: string;
  city: string;
  activeUsers: number;
}

export interface Ga4EventCounts {
  whatsapp_click: number;
  phone_click: number;
  email_click: number;
  contact_form_submit: number;
  main_cta_click: number;
}

export interface Ga4DashboardReport {
  range: AnalyticsRange;
  generatedAt: string;
  summary: {
    activeUsers: number;
    newUsers: number;
    sessions: number;
    pageViews: number;
  };
  dailyTrend: Ga4DailyPoint[];
  channels: Ga4ChannelRow[];
  topPages: Ga4PageRow[];
  devices: Ga4DeviceRow[];
  locations: Ga4GeoRow[];
  campaigns?: Ga4CampaignRow[];
  events: Ga4EventCounts;
}
