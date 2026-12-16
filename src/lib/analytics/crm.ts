import "server-only";

export interface CrmLeadCountResult {
  totalLeads: number;
  startDate: string;
  endDate: string;
}

interface AppsScriptCountLeadsPayload {
  secret: string;
  action: "countLeadsByDateRange";
  startDate: string;
  endDate: string;
}

const REQUEST_TIMEOUT_MS = 10_000;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (typeof value !== "string" || !ISO_DATE_PATTERN.test(value)) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const utcDate = new Date(0);
  utcDate.setUTCFullYear(year, month - 1, day);

  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

function validateDateRange(startDate: string, endDate: string): void {
  if (!isValidIsoDate(startDate)) {
    throw new Error("Invalid startDate: must be a valid YYYY-MM-DD date.");
  }

  if (!isValidIsoDate(endDate)) {
    throw new Error("Invalid endDate: must be a valid YYYY-MM-DD date.");
  }

  if (startDate > endDate) {
    throw new Error(
      "Invalid date range: startDate cannot be later than endDate.",
    );
  }
}

function getValidatedCrmConfig(): { url: string; secret: string } {
  const rawUrl = process.env.GOOGLE_SCRIPT_URL?.trim() ?? "";
  const rawSecret = process.env.GOOGLE_SCRIPT_SECRET ?? "";

  if (!rawUrl || !rawSecret.trim()) {
    throw new Error("CRM integration is not configured.");
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new Error("CRM integration URL configuration is invalid.");
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error("CRM integration URL configuration is invalid.");
  }

  return {
    url: parsedUrl.toString(),
    secret: rawSecret,
  };
}

function isValidAppsScriptCountResponse(
  payload: unknown,
  expectedStartDate: string,
  expectedEndDate: string,
): payload is { success: true } & CrmLeadCountResult {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return false;
  }

  const record = payload as Record<string, unknown>;

  if (record.success !== true) {
    return false;
  }

  if (
    typeof record.totalLeads !== "number" ||
    !Number.isSafeInteger(record.totalLeads) ||
    record.totalLeads < 0
  ) {
    return false;
  }

  if (
    record.startDate !== expectedStartDate ||
    record.endDate !== expectedEndDate
  ) {
    return false;
  }

  return true;
}

export async function countLeadsByDateRange(
  startDate: string,
  endDate: string,
): Promise<CrmLeadCountResult> {
  if (typeof window !== "undefined") {
    throw new Error(
      "countLeadsByDateRange must only be executed on the server.",
    );
  }

  validateDateRange(startDate, endDate);

  const { url, secret } = getValidatedCrmConfig();

  const requestBody: AppsScriptCountLeadsPayload = {
    secret,
    action: "countLeadsByDateRange",
    startDate,
    endDate,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  let parsedPayload: unknown;
  try {
    let response: Response;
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
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        throw new Error("CRM analytics request timed out.");
      }

      throw new Error("Unable to connect to the CRM analytics service.");
    }

    if (!response.ok) {
      throw new Error(
        `CRM analytics service responded with HTTP status ${response.status}.`,
      );
    }

    try {
      parsedPayload = await response.json();
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        throw new Error("CRM analytics request timed out.");
      }

      throw new Error(
        "CRM analytics service returned an invalid JSON response.",
      );
    }
  } finally {
    clearTimeout(timeoutId);
  }

  if (
    !parsedPayload ||
    typeof parsedPayload !== "object" ||
    Array.isArray(parsedPayload)
  ) {
    throw new Error("CRM analytics service returned an unexpected response.");
  }

  const record = parsedPayload as Record<string, unknown>;
  if (record.success !== true) {
    throw new Error("CRM analytics request failed.");
  }

  if (!isValidAppsScriptCountResponse(parsedPayload, startDate, endDate)) {
    throw new Error("CRM analytics service returned invalid lead count data.");
  }

  return {
    totalLeads: parsedPayload.totalLeads,
    startDate: parsedPayload.startDate,
    endDate: parsedPayload.endDate,
  };
}
