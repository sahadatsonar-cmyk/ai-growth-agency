import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { countLeadsByDateRange } from "@/lib/analytics/crm";
import { getGa4Analytics } from "@/lib/analytics/ga4";
import type {
  AnalyticsApiResponse,
  AnalyticsDateRange,
  AnalyticsErrorResponse,
  AnalyticsSuccessResponse,
} from "@/lib/analytics/types";

const DHAKA_TIME_ZONE = "Asia/Dhaka";
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DEFAULT_RANGE_DAYS = 30;

function jsonResponse(
  body: AnalyticsApiResponse,
  status: number,
): NextResponse<AnalyticsApiResponse> {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function createUtcDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function formatUtcDate(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseStrictIsoDate(value: string): Date | null {
  if (!DATE_PATTERN.test(value)) {
    return null;
  }

  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const utcDate = createUtcDate(year, month, day);

  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return utcDate;
}

function getTodayInDhaka(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DHAKA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Unable to resolve current date in Asia/Dhaka.");
  }

  return `${year}-${month}-${day}`;
}

function getDefaultDateRange(): AnalyticsDateRange {
  const endDate = getTodayInDhaka();
  const parsedEndDate = parseStrictIsoDate(endDate);

  if (!parsedEndDate) {
    throw new Error("Resolved Asia/Dhaka date is invalid.");
  }

  const startUtcDate = new Date(parsedEndDate);
  startUtcDate.setUTCDate(startUtcDate.getUTCDate() - (DEFAULT_RANGE_DAYS - 1));

  return {
    startDate: formatUtcDate(startUtcDate),
    endDate,
  };
}

type DateRangeValidationResult =
  | { ok: true; dateRange: AnalyticsDateRange }
  | { ok: false; error: string };

function resolveDateRange(requestUrl: string): DateRangeValidationResult {
  const { searchParams } = new URL(requestUrl);

  const startDates = searchParams.getAll("startDate");
  const endDates = searchParams.getAll("endDate");

  if (startDates.length > 1 || endDates.length > 1) {
    return {
      ok: false,
      error: "Duplicate startDate or endDate parameters are not allowed.",
    };
  }

  if (startDates.length === 0 && endDates.length === 0) {
    return {
      ok: true,
      dateRange: getDefaultDateRange(),
    };
  }

  if (startDates.length !== 1 || endDates.length !== 1) {
    return {
      ok: false,
      error: "Both startDate and endDate must be provided together.",
    };
  }

  const startDate = startDates[0];
  const endDate = endDates[0];

  if (
    startDate === undefined ||
    endDate === undefined ||
    !parseStrictIsoDate(startDate) ||
    !parseStrictIsoDate(endDate)
  ) {
    return {
      ok: false,
      error:
        "startDate and endDate must be valid calendar dates in YYYY-MM-DD format.",
    };
  }

  if (startDate > endDate) {
    return {
      ok: false,
      error: "startDate cannot be later than endDate.",
    };
  }

  return {
    ok: true,
    dateRange: {
      startDate,
      endDate,
    },
  };
}

export async function GET(
  request: Request,
): Promise<NextResponse<AnalyticsApiResponse>> {
  try {
    const authenticated = await isAdminAuthenticated();

    if (!authenticated) {
      return jsonResponse(
        {
          success: false,
          error: "Unauthorized.",
        },
        401,
      );
    }

    const dateRangeResult = resolveDateRange(request.url);

    if (!dateRangeResult.ok) {
      return jsonResponse(
        {
          success: false,
          error: dateRangeResult.error,
        },
        400,
      );
    }

    const { startDate, endDate } = dateRangeResult.dateRange;

    const [ga4Result, crmResult] = await Promise.allSettled([
      getGa4Analytics(startDate, endDate),
      countLeadsByDateRange(startDate, endDate),
    ]);

    if (ga4Result.status === "rejected") {
      console.error(
        "[Analytics API] GA4 failure:",
        ga4Result.reason instanceof Error
          ? ga4Result.reason.message
          : "Unknown GA4 error",
      );
    }

    if (crmResult.status === "rejected") {
      console.error(
        "[Analytics API] CRM failure:",
        crmResult.reason instanceof Error
          ? crmResult.reason.message
          : "Unknown CRM error",
      );
    }

    if (ga4Result.status === "rejected" || crmResult.status === "rejected") {
      return jsonResponse(
        {
          success: false,
          error: "Failed to retrieve analytics data from upstream services.",
        },
        502,
      );
    }

    const ga4Data = ga4Result.value;
    const crmData = crmResult.value;

    if (ga4Data === null) {
      const emptyResponse: AnalyticsErrorResponse = {
        success: false,
        error:
          "Analytics data is not available for the selected date range yet.",
      };

      return jsonResponse(emptyResponse, 200);
    }

    const totalVisitors = ga4Data.metrics.totalVisitors;
    const totalLeads = crmData.totalLeads;

    const rawConversionRate =
      totalVisitors === 0 ? 0 : (totalLeads / totalVisitors) * 100;

    const conversionRate = Number.isFinite(rawConversionRate)
      ? rawConversionRate
      : 0;

    const successResponse: AnalyticsSuccessResponse = {
      success: true,
      dateRange: {
        startDate,
        endDate,
      },
      metrics: {
        totalVisitors,
        totalSessions: ga4Data.metrics.totalSessions,
        pageViews: ga4Data.metrics.pageViews,
        totalLeads,
        conversionRate,
      },
      trafficSources: ga4Data.trafficSources,
      topPages: ga4Data.topPages,
      deviceBreakdown: ga4Data.deviceBreakdown,
    };

    return jsonResponse(successResponse, 200);
  } catch {
    return jsonResponse(
      {
        success: false,
        error: "An unexpected internal error occurred.",
      },
      500,
    );
  }
}
