export type DefaultLeadStatus =
  | "New"
  | "Contacted"
  | "Qualified"
  | "Proposal Sent"
  | "Won"
  | "Lost";

export type AnalyticsDateRangePreset =
  | "last7days"
  | "last30days"
  | "last90days";

export type SettingKey =
  | "agencyName"
  | "timezone"
  | "notificationEnabled"
  | "notificationEmail"
  | "defaultLeadStatus"
  | "analyticsDateRange";

export interface SystemSettings {
  agencyName: string;
  timezone: string;
  notificationEnabled: boolean;
  notificationEmail: string;
  defaultLeadStatus: DefaultLeadStatus;
  analyticsDateRange: AnalyticsDateRangePreset;
}

export type SystemSettingsUpdate = Partial<SystemSettings>;

export type SettingsUpdatedAt = Record<SettingKey, string>;

export interface SettingsGetSuccessResponse {
  success: true;
  settings: SystemSettings;
  updatedAt: SettingsUpdatedAt;
}

export interface SettingsUpdateSuccessResponse {
  success: true;
  message: string;
  updatedKeys: SettingKey[];
  settings: SystemSettings;
  updatedAt: SettingsUpdatedAt;
}

export interface SettingsErrorResponse {
  success: false;
  error: string;
}

export type SettingsGetApiResponse =
  | SettingsGetSuccessResponse
  | SettingsErrorResponse;

export type SettingsUpdateApiResponse =
  | SettingsUpdateSuccessResponse
  | SettingsErrorResponse;
