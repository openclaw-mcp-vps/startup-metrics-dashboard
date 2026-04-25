export type MetricTrend = "up" | "down" | "flat";
export type MetricFormat = "currency" | "number" | "percent";

export interface MetricSummary {
  id: string;
  label: string;
  value: number;
  previousValue: number;
  deltaPercent: number;
  trend: MetricTrend;
  format: MetricFormat;
  source: "stripe" | "analytics" | "social" | "combined";
}

export interface TimeSeriesPoint {
  [key: string]: string | number | undefined;
  date: string;
  revenue?: number;
  sessions?: number;
  signups?: number;
  followers?: number;
  engagement?: number;
}

export interface StripeMetrics {
  mrr: number;
  activeCustomers: number;
  newCustomers30d: number;
  revenue30d: number;
  conversionRate: number;
  series: TimeSeriesPoint[];
  refreshedAt: string;
}

export interface AnalyticsMetrics {
  sessions30d: number;
  bounceRate: number;
  avgSessionDurationSeconds: number;
  trialSignups30d: number;
  series: TimeSeriesPoint[];
  refreshedAt: string;
}

export interface SocialMetrics {
  followersTotal: number;
  followerGrowth30d: number;
  engagementRate: number;
  topChannel: string;
  series: TimeSeriesPoint[];
  refreshedAt: string;
}

export interface UnifiedMetrics {
  headlineKpis: MetricSummary[];
  combinedSeries: TimeSeriesPoint[];
  refreshedAt: string;
}

export interface DashboardSnapshot {
  stripe: StripeMetrics;
  analytics: AnalyticsMetrics;
  social: SocialMetrics;
  unified: UnifiedMetrics;
}
