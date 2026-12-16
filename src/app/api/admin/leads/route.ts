import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const UPSTREAM_TIMEOUT_MS = 10_000;
const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 100;
const MAX_PAGE_SIZE = 100;

const ALLOWED_LEAD_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Won",
  "Lost",
] as const;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const POSITIVE_INTEGER_STRING_PATTERN = /^\d+$/;

type AllowedLeadStatus = (typeof ALLOWED_LEAD_STATUSES)[number];

interface LeadRecord {
  leadId: string;
  createdAt: string;
  name: string;
  email: string;
  business: string;
  service: string;
  message: string;
  status: string;
}

interface AppsScriptBaseResponse {
  success: boolean;
  message?: string;
}

interface AppsScriptListLeadsResponse extends AppsScriptBaseResponse {
  page?: unknown;
  pageSize?: unknown;
  totalLeads?: unknown;
  hasMore?: unknown;
  leads?: unknown[];
}

interface AppsScriptUpdateStatusResponse extends AppsScriptBaseResponse {
  leadId?: unknown;
  status?: unknown;
}

interface AppsScriptConfig {
  scriptUrl: string;
  secret: string;
}

type UpstreamCallResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; response: NextResponse };

function jsonNoStore(data: Record<string, unknown>, status: number) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function toSafeString(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return "";
  return String(value);
}

function isAllowedLeadStatus(value: string): value is AllowedLeadStatus {
  return (ALLOWED_LEAD_STATUSES as readonly string[]).includes(value);
}

function normalizeLead(item: unknown): LeadRecord | null {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    return null;
  }

  const record = item as Record<string, unknown>;

  return {
    leadId: toSafeString(record.leadId).trim(),
    createdAt: toSafeString(record.createdAt),
    name: toSafeString(record.name),
    email: toSafeString(record.email),
    business: toSafeString(record.business),
    service: toSafeString(record.service),
    message: toSafeString(record.message),
    status: toSafeString(record.status),
  };
}

function parsePositiveSafeIntParam(
  searchParams: URLSearchParams,
  name: string,
  defaultValue: number,
  maxValue?: number,
): { ok: true; value: number } | { ok: false; response: NextResponse } {
  const values = searchParams.getAll(name);

  if (values.length === 0) {
    return { ok: true, value: defaultValue };
  }

  if (values.length > 1) {
    return {
      ok: false,
      response: jsonNoStore(
        {
          success: false,
          message: `Duplicate ${name} query parameter.`,
        },
        400,
      ),
    };
  }

  const rawValue = values[0];

  if (!POSITIVE_INTEGER_STRING_PATTERN.test(rawValue)) {
    return {
      ok: false,
      response: jsonNoStore(
        {
          success: false,
          message: `Invalid ${name}: must be a positive integer.`,
        },
        400,
      ),
    };
  }

  const parsed = Number(rawValue);

  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return {
      ok: false,
      response: jsonNoStore(
        {
          success: false,
          message: `Invalid ${name}: must be a positive safe integer.`,
        },
        400,
      ),
    };
  }

  if (maxValue !== undefined && parsed > maxValue) {
    return {
      ok: false,
      response: jsonNoStore(
        {
          success: false,
          message: `Invalid ${name}: must not exceed ${maxValue}.`,
        },
        400,
      ),
    };
  }

  return { ok: true, value: parsed };
}

function getAppsScriptConfig():
  | { ok: true; config: AppsScriptConfig }
  | { ok: false; response: NextResponse } {
  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  const secret = process.env.GOOGLE_SCRIPT_SECRET;

  if (!scriptUrl || !secret) {
    console.error("Google Apps Script environment variables are missing.");

    return {
      ok: false,
      response: jsonNoStore(
        {
          success: false,
          message: "Server configuration error.",
        },
        500,
      ),
    };
  }

  try {
    new URL(scriptUrl);
  } catch {
    console.error("Google Apps Script URL is invalid.");

    return {
      ok: false,
      response: jsonNoStore(
        {
          success: false,
          message: "Server configuration error.",
        },
        500,
      ),
    };
  }

  return {
    ok: true,
    config: { scriptUrl, secret },
  };
}

async function callAppsScript(
  config: AppsScriptConfig,
  payload: Record<string, unknown>,
  upstreamFailureMessage: string,
): Promise<UpstreamCallResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, UPSTREAM_TIMEOUT_MS);

  let upstreamResponse: Response;
  let rawText: string;

  try {
    upstreamResponse = await fetch(config.scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...payload,
        secret: config.secret,
      }),
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
    });

    rawText = await upstreamResponse.text();
  } catch (fetchError) {
    const isAbortError =
      controller.signal.aborted ||
      (typeof fetchError === "object" &&
        fetchError !== null &&
        "name" in fetchError &&
        (fetchError as { name?: unknown }).name === "AbortError");

    if (isAbortError) {
      console.error("Google Apps Script request timed out.");

      return {
        ok: false,
        response: jsonNoStore(
          {
            success: false,
            message: "Upstream request timed out.",
          },
          504,
        ),
      };
    }

    console.error(
      "Google Apps Script network or response error:",
      fetchError instanceof Error ? fetchError.message : "Unknown error",
    );

    return {
      ok: false,
      response: jsonNoStore(
        {
          success: false,
          message: upstreamFailureMessage,
        },
        502,
      ),
    };
  } finally {
    clearTimeout(timeoutId);
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(rawText);
  } catch {
    console.error("Google Apps Script returned invalid JSON.");

    return {
      ok: false,
      response: jsonNoStore(
        {
          success: false,
          message: "Invalid upstream response.",
        },
        502,
      ),
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    console.error("Google Apps Script returned an unexpected payload shape.");

    return {
      ok: false,
      response: jsonNoStore(
        {
          success: false,
          message: "Invalid upstream response.",
        },
        502,
      ),
    };
  }

  if (!upstreamResponse.ok) {
    console.error("Google Apps Script returned non-OK HTTP status.");

    return {
      ok: false,
      response: jsonNoStore(
        {
          success: false,
          message: upstreamFailureMessage,
        },
        502,
      ),
    };
  }

  return {
    ok: true,
    data: parsed as Record<string, unknown>,
  };
}

export async function GET(request: Request) {
  try {
    const isAuthenticated = await isAdminAuthenticated();

    if (!isAuthenticated) {
      return jsonNoStore(
        {
          success: false,
          message: "Unauthorized.",
        },
        401,
      );
    }

    const { searchParams } = new URL(request.url);

    const pageResult = parsePositiveSafeIntParam(
      searchParams,
      "page",
      DEFAULT_PAGE,
    );
    if (!pageResult.ok) {
      return pageResult.response;
    }

    const pageSizeResult = parsePositiveSafeIntParam(
      searchParams,
      "pageSize",
      DEFAULT_PAGE_SIZE,
      MAX_PAGE_SIZE,
    );
    if (!pageSizeResult.ok) {
      return pageSizeResult.response;
    }

    const requestedPage = pageResult.value;
    const requestedPageSize = pageSizeResult.value;

    const configResult = getAppsScriptConfig();
    if (!configResult.ok) {
      return configResult.response;
    }

    const upstream = await callAppsScript(
      configResult.config,
      {
        action: "listLeads",
        page: requestedPage,
        pageSize: requestedPageSize,
      },
      "Unable to fetch leads.",
    );

    if (!upstream.ok) {
      return upstream.response;
    }

    const result = upstream.data as unknown as AppsScriptListLeadsResponse;

    if (result.success !== true) {
      console.error("Google Apps Script rejected listLeads request.");

      return jsonNoStore(
        {
          success: false,
          message: "Unable to fetch leads.",
        },
        502,
      );
    }

    if (
      typeof result.page !== "number" ||
      !Number.isSafeInteger(result.page) ||
      result.page !== requestedPage ||
      typeof result.pageSize !== "number" ||
      !Number.isSafeInteger(result.pageSize) ||
      result.pageSize !== requestedPageSize ||
      typeof result.totalLeads !== "number" ||
      !Number.isSafeInteger(result.totalLeads) ||
      result.totalLeads < 0 ||
      typeof result.hasMore !== "boolean" ||
      !Array.isArray(result.leads) ||
      result.leads.length > requestedPageSize ||
      result.totalLeads < result.leads.length
    ) {
      console.error(
        "Google Apps Script response has invalid or inconsistent pagination metadata.",
      );

      return jsonNoStore(
        {
          success: false,
          message: "Invalid upstream response.",
        },
        502,
      );
    }

    const leads = result.leads
      .map(normalizeLead)
      .filter((lead): lead is LeadRecord => lead !== null);

    return jsonNoStore(
      {
        success: true,
        page: requestedPage,
        pageSize: requestedPageSize,
        totalLeads: result.totalLeads,
        hasMore: result.hasMore,
        leads,
      },
      200,
    );
  } catch (error) {
    console.error(
      "Admin leads GET error:",
      error instanceof Error ? error.message : "Unknown error",
    );

    return jsonNoStore(
      {
        success: false,
        message: "Unable to process request.",
      },
      500,
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const isAuthenticated = await isAdminAuthenticated();

    if (!isAuthenticated) {
      return jsonNoStore(
        {
          success: false,
          message: "Unauthorized.",
        },
        401,
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return jsonNoStore(
        {
          success: false,
          message: "Invalid JSON payload.",
        },
        400,
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonNoStore(
        {
          success: false,
          message: "Invalid request payload.",
        },
        400,
      );
    }

    const rawLeadId = (body as { leadId?: unknown }).leadId;
    const rawStatus = (body as { status?: unknown }).status;

    const leadId = typeof rawLeadId === "string" ? rawLeadId.trim() : "";
    const status = typeof rawStatus === "string" ? rawStatus.trim() : "";

    if (!leadId || !UUID_PATTERN.test(leadId)) {
      return jsonNoStore(
        {
          success: false,
          message: "Invalid lead ID.",
        },
        400,
      );
    }

    if (!isAllowedLeadStatus(status)) {
      return jsonNoStore(
        {
          success: false,
          message: "Invalid lead status.",
        },
        400,
      );
    }

    const configResult = getAppsScriptConfig();
    if (!configResult.ok) {
      return configResult.response;
    }

    const upstream = await callAppsScript(
      configResult.config,
      {
        action: "updateLeadStatus",
        leadId,
        status,
      },
      "Unable to update lead status.",
    );

    if (!upstream.ok) {
      return upstream.response;
    }

    const result = upstream.data as unknown as AppsScriptUpdateStatusResponse;

    if (result.success !== true) {
      const upstreamMessage =
        typeof result.message === "string" ? result.message.trim() : "";

      if (upstreamMessage === "Lead not found") {
        return jsonNoStore(
          {
            success: false,
            message: "Lead not found.",
          },
          404,
        );
      }

      if (upstreamMessage.includes("Duplicate Lead ID")) {
        return jsonNoStore(
          {
            success: false,
            message: "Duplicate Lead ID found. Status update aborted.",
          },
          409,
        );
      }

      if (
        upstreamMessage === "Lead ID is required" ||
        upstreamMessage === "Invalid lead status"
      ) {
        return jsonNoStore(
          {
            success: false,
            message: upstreamMessage,
          },
          400,
        );
      }

      console.error("Google Apps Script rejected updateLeadStatus request.");

      return jsonNoStore(
        {
          success: false,
          message: "Unable to update lead status.",
        },
        502,
      );
    }

    const responseLeadId =
      typeof result.leadId === "string" &&
      UUID_PATTERN.test(result.leadId.trim())
        ? result.leadId.trim()
        : leadId;

    const responseStatus =
      typeof result.status === "string" &&
      isAllowedLeadStatus(result.status.trim())
        ? result.status.trim()
        : status;

    return jsonNoStore(
      {
        success: true,
        message: "Lead status updated successfully",
        leadId: responseLeadId,
        status: responseStatus,
      },
      200,
    );
  } catch (error) {
    console.error(
      "Admin leads PATCH error:",
      error instanceof Error ? error.message : "Unknown error",
    );

    return jsonNoStore(
      {
        success: false,
        message: "Unable to process request.",
      },
      500,
    );
  }
}
