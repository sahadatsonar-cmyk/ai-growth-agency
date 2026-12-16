import "server-only";

import type {
  SettingKey,
  SettingsUpdatedAt,
  SystemSettings,
  SystemSettingsUpdate,
} from "./types";
import {
  isPlainObject,
  validateSettingsUpdatedAt,
  validateSettingsUpdatePayload,
  validateSystemSettings,
  validateUpdatedKeys,
} from "./validation";

const REQUEST_TIMEOUT_MS = 10_000;

export class SettingsConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SettingsConfigurationError";
  }
}

export class SettingsValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SettingsValidationError";
  }
}

export class SettingsTimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SettingsTimeoutError";
  }
}

export class SettingsUpstreamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SettingsUpstreamError";
  }
}

interface AppsScriptConfig {
  url: string;
  secret: string;
}

interface AppsScriptGetSettingsRequest {
  secret: string;
  action: "getSettings";
}

interface AppsScriptUpdateSettingsRequest {
  secret: string;
  action: "updateSettings";
  settings: SystemSettingsUpdate;
}

type AppsScriptSettingsRequest =
  | AppsScriptGetSettingsRequest
  | AppsScriptUpdateSettingsRequest;

function getValidatedAppsScriptConfig(): AppsScriptConfig {
  const rawUrl = process.env.GOOGLE_SCRIPT_URL?.trim() ?? "";
  const rawSecret = process.env.GOOGLE_SCRIPT_SECRET ?? "";

  if (!rawUrl || !rawSecret.trim()) {
    throw new SettingsConfigurationError(
      "Settings integration is not configured.",
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new SettingsConfigurationError(
      "Settings integration URL configuration is invalid.",
    );
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new SettingsConfigurationError(
      "Settings integration URL configuration is invalid.",
    );
  }

  return {
    url: parsedUrl.toString(),
    secret: rawSecret,
  };
}

async function callSettingsAppsScript(
  payloadWithoutSecret:
    | Omit<AppsScriptGetSettingsRequest, "secret">
    | Omit<AppsScriptUpdateSettingsRequest, "secret">,
): Promise<Record<string, unknown>> {
  if (typeof window !== "undefined") {
    throw new SettingsConfigurationError(
      "Settings service must only be executed on the server.",
    );
  }

  const { url, secret } = getValidatedAppsScriptConfig();

  const requestBody: AppsScriptSettingsRequest =
    payloadWithoutSecret.action === "getSettings"
      ? {
          secret,
          action: "getSettings",
        }
      : {
          secret,
          action: "updateSettings",
          settings: payloadWithoutSecret.settings,
        };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  let rawText: string;
  let response: Response;

  try {
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(requestBody),
        redirect: "follow",
        cache: "no-store",
        signal: controller.signal,
      });

      rawText = await response.text();
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        throw new SettingsTimeoutError("Settings upstream request timed out.");
      }

      throw new SettingsUpstreamError(
        "Unable to connect to the settings service.",
      );
    }
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new SettingsUpstreamError(
      `Settings service responded with HTTP status ${response.status}.`,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new SettingsUpstreamError(
      "Settings service returned an invalid JSON response.",
    );
  }

  if (!isPlainObject(parsed)) {
    throw new SettingsUpstreamError(
      "Settings service returned an unexpected response.",
    );
  }

  if (parsed.success !== true) {
    throw new SettingsUpstreamError("Settings upstream request failed.");
  }

  return parsed;
}

export interface GetSystemSettingsResult {
  settings: SystemSettings;
  updatedAt: SettingsUpdatedAt;
}

export async function getSystemSettings(): Promise<GetSystemSettingsResult> {
  const upstream = await callSettingsAppsScript({
    action: "getSettings",
  });

  const settings = validateSystemSettings(upstream.settings);
  const updatedAt = validateSettingsUpdatedAt(upstream.updatedAt);

  if (!settings || !updatedAt) {
    throw new SettingsUpstreamError(
      "Settings service returned invalid settings data.",
    );
  }

  return {
    settings,
    updatedAt,
  };
}

export interface UpdateSystemSettingsResult {
  message: string;
  updatedKeys: SettingKey[];
  settings: SystemSettings;
  updatedAt: SettingsUpdatedAt;
}

export async function updateSystemSettings(
  updates: SystemSettingsUpdate,
): Promise<UpdateSystemSettingsResult> {
  const validatedPayload = validateSettingsUpdatePayload(updates);
  if (!validatedPayload.ok) {
    throw new SettingsValidationError(validatedPayload.error);
  }

  const upstream = await callSettingsAppsScript({
    action: "updateSettings",
    settings: validatedPayload.updates,
  });

  const settings = validateSystemSettings(upstream.settings);
  const updatedAt = validateSettingsUpdatedAt(upstream.updatedAt);
  const updatedKeys = validateUpdatedKeys(upstream.updatedKeys);

  if (!settings || !updatedAt) {
    throw new SettingsUpstreamError(
      "Settings service returned invalid updated settings data.",
    );
  }

  return {
    message:
      typeof upstream.message === "string" && upstream.message.trim()
        ? upstream.message.trim()
        : "Settings updated successfully",
    updatedKeys: updatedKeys ?? validatedPayload.updatedKeys,
    settings,
    updatedAt,
  };
}
