export interface AnalyticsDateRange {
  startDate: string;
  endDate: string;
}

export interface AnalyticsMetrics {
  totalVisitors: number;
  totalSessions: number;
  pageViews: number;
  totalLeads: number;
  conversionRate: number;
}

export interface AnalyticsTrafficSource {
  channel: string;
  sessions: number;
}

export interface AnalyticsTopPage {
  pagePath: string;
  pageViews: number;
}

export interface AnalyticsDeviceBreakdown {
  desktop: number;
  mobile: number;
  tablet: number;
}

export interface AnalyticsSuccessResponse {
  success: true;
  dateRange: AnalyticsDateRange;
  metrics: AnalyticsMetrics;
  trafficSources: AnalyticsTrafficSource[];
  topPages: AnalyticsTopPage[];
  deviceBreakdown: AnalyticsDeviceBreakdown;
}

export interface AnalyticsErrorResponse {
  success: false;
  error: string;
}

export type AnalyticsApiResponse =
  | AnalyticsSuccessResponse
  | AnalyticsErrorResponse;
