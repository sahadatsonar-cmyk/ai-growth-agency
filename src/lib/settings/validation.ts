import type {
  AnalyticsDateRangePreset,
  DefaultLeadStatus,
  SettingKey,
  SettingsUpdatedAt,
  SystemSettings,
  SystemSettingsUpdate,
} from "./types";

export const ALLOWED_LEAD_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Won",
  "Lost",
] as const satisfies readonly DefaultLeadStatus[];

export const ALLOWED_ANALYTICS_DATE_RANGES = [
  "last7days",
  "last30days",
  "last90days",
] as const satisfies readonly AnalyticsDateRangePreset[];

export const ALLOWED_SETTING_KEYS = [
  "agencyName",
  "timezone",
  "notificationEnabled",
  "notificationEmail",
  "defaultLeadStatus",
  "analyticsDateRange",
] as const satisfies readonly SettingKey[];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IANA_TIMEZONE_PATTERN = /^[A-Za-z0-9_+-]+(?:\/[A-Za-z0-9_+-]+)*$/;
const MAX_AGENCY_NAME_LENGTH = 100;
const MAX_TIMEZONE_LENGTH = 100;
const MAX_EMAIL_LENGTH = 150;

export function isPlainObject(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isAllowedSettingKey(value: string): value is SettingKey {
  return (ALLOWED_SETTING_KEYS as readonly string[]).includes(value);
}

export function isAllowedLeadStatus(value: string): value is DefaultLeadStatus {
  return (ALLOWED_LEAD_STATUSES as readonly string[]).includes(value);
}

export function isAllowedAnalyticsDateRange(
  value: string,
): value is AnalyticsDateRangePreset {
  return (ALLOWED_ANALYTICS_DATE_RANGES as readonly string[]).includes(value);
}

export function isValidIanaTimezone(value: string): boolean {
  const trimmed = value.trim();

  if (
    !trimmed ||
    trimmed.length > MAX_TIMEZONE_LENGTH ||
    !IANA_TIMEZONE_PATTERN.test(trimmed)
  ) {
    return false;
  }

  try {
    Intl.DateTimeFormat(undefined, { timeZone: trimmed });
    return true;
  } catch {
    return false;
  }
}

export type FieldValidationResult<K extends SettingKey> =
  | { ok: true; value: SystemSettings[K] }
  | { ok: false; error: string };

export function validateSettingField<K extends SettingKey>(
  key: K,
  value: unknown,
): FieldValidationResult<K> {
  switch (key) {
    case "agencyName": {
      if (typeof value !== "string") {
        return { ok: false, error: "agencyName must be a string." };
      }

      const trimmed = value.trim();
      if (!trimmed || trimmed.length > MAX_AGENCY_NAME_LENGTH) {
        return {
          ok: false,
          error: `agencyName must be a non-empty string up to ${MAX_AGENCY_NAME_LENGTH} characters.`,
        };
      }

      return { ok: true, value: trimmed as SystemSettings[K] };
    }

    case "timezone": {
      if (typeof value !== "string" || !isValidIanaTimezone(value)) {
        return { ok: false, error: "timezone must be a valid IANA timezone." };
      }

      return { ok: true, value: value.trim() as SystemSettings[K] };
    }

    case "notificationEnabled": {
      if (typeof value !== "boolean") {
        return { ok: false, error: "notificationEnabled must be a boolean." };
      }

      return { ok: true, value: value as SystemSettings[K] };
    }

    case "notificationEmail": {
      if (typeof value !== "string") {
        return { ok: false, error: "notificationEmail must be a string." };
      }

      const trimmed = value.trim();
      if (
        !trimmed ||
        trimmed.length > MAX_EMAIL_LENGTH ||
        !EMAIL_PATTERN.test(trimmed)
      ) {
        return {
          ok: false,
          error: "notificationEmail must be a valid email address.",
        };
      }

      return { ok: true, value: trimmed as SystemSettings[K] };
    }

    case "defaultLeadStatus": {
      if (typeof value !== "string") {
        return { ok: false, error: "defaultLeadStatus must be a string." };
      }

      const trimmed = value.trim();
      if (!isAllowedLeadStatus(trimmed)) {
        return {
          ok: false,
          error: `defaultLeadStatus must be one of: ${ALLOWED_LEAD_STATUSES.join(", ")}.`,
        };
      }

      return { ok: true, value: trimmed as SystemSettings[K] };
    }

    case "analyticsDateRange": {
      if (typeof value !== "string") {
        return { ok: false, error: "analyticsDateRange must be a string." };
      }

      const trimmed = value.trim();
      if (!isAllowedAnalyticsDateRange(trimmed)) {
        return {
          ok: false,
          error: `analyticsDateRange must be one of: ${ALLOWED_ANALYTICS_DATE_RANGES.join(", ")}.`,
        };
      }

      return { ok: true, value: trimmed as SystemSettings[K] };
    }
  }
}

export type SettingsUpdateValidationResult =
  | { ok: true; updatedKeys: SettingKey[]; updates: SystemSettingsUpdate }
  | { ok: false; error: string };

export function validateSettingsUpdatePayload(
  payload: unknown,
): SettingsUpdateValidationResult {
  if (!isPlainObject(payload)) {
    return { ok: false, error: "Invalid request payload." };
  }

  let candidate: Record<string, unknown>;

  if (Object.prototype.hasOwnProperty.call(payload, "settings")) {
    const topKeys = Object.keys(payload);
    for (const topKey of topKeys) {
      if (topKey !== "settings") {
        return { ok: false, error: `Unknown setting key: ${topKey}.` };
      }
    }

    if (!isPlainObject(payload.settings)) {
      return {
        ok: false,
        error: "Invalid settings payload: expected an object.",
      };
    }

    candidate = payload.settings;
  } else {
    candidate = payload;
  }

  const keys = Object.keys(candidate);
  if (keys.length === 0) {
    return {
      ok: false,
      error: "At least one setting must be provided to update.",
    };
  }

  const validatedUpdates: SystemSettingsUpdate = {};
  const updatedKeys: SettingKey[] = [];

  for (const key of keys) {
    if (!isAllowedSettingKey(key)) {
      return { ok: false, error: `Unknown setting key: ${key}.` };
    }

    const fieldResult = validateSettingField(key, candidate[key]);
    if (!fieldResult.ok) {
      return { ok: false, error: fieldResult.error };
    }

    assignValidatedSetting(validatedUpdates, key, fieldResult.value);
    updatedKeys.push(key);
  }

  return {
    ok: true,
    updatedKeys,
    updates: validatedUpdates,
  };
}

function assignValidatedSetting<K extends SettingKey>(
  target: SystemSettingsUpdate,
  key: K,
  value: SystemSettings[K],
): void {
  target[key] = value;
}

export function validateSystemSettings(value: unknown): SystemSettings | null {
  if (!isPlainObject(value)) {
    return null;
  }

  const agencyName = validateSettingField("agencyName", value.agencyName);
  const timezone = validateSettingField("timezone", value.timezone);
  const notificationEnabled = validateSettingField(
    "notificationEnabled",
    value.notificationEnabled,
  );
  const notificationEmail = validateSettingField(
    "notificationEmail",
    value.notificationEmail,
  );
  const defaultLeadStatus = validateSettingField(
    "defaultLeadStatus",
    value.defaultLeadStatus,
  );
  const analyticsDateRange = validateSettingField(
    "analyticsDateRange",
    value.analyticsDateRange,
  );

  if (
    !agencyName.ok ||
    !timezone.ok ||
    !notificationEnabled.ok ||
    !notificationEmail.ok ||
    !defaultLeadStatus.ok ||
    !analyticsDateRange.ok
  ) {
    return null;
  }

  return {
    agencyName: agencyName.value,
    timezone: timezone.value,
    notificationEnabled: notificationEnabled.value,
    notificationEmail: notificationEmail.value,
    defaultLeadStatus: defaultLeadStatus.value,
    analyticsDateRange: analyticsDateRange.value,
  };
}

export function validateSettingsUpdatedAt(
  value: unknown,
): SettingsUpdatedAt | null {
  if (!isPlainObject(value)) {
    return null;
  }

  const result: Partial<SettingsUpdatedAt> = {};

  for (const key of ALLOWED_SETTING_KEYS) {
    const rawTimestamp = value[key];
    if (typeof rawTimestamp !== "string") {
      return null;
    }
    result[key] = rawTimestamp;
  }

  return result as SettingsUpdatedAt;
}

export function validateUpdatedKeys(value: unknown): SettingKey[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const keys: SettingKey[] = [];
  for (const item of value) {
    if (typeof item !== "string" || !isAllowedSettingKey(item)) {
      return null;
    }
    keys.push(item);
  }

  return keys;
}
