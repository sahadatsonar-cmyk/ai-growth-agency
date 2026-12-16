import "server-only";

import { BetaAnalyticsDataClient } from "@google-analytics/data";

export interface Ga4DateRange {
  startDate: string;
  endDate: string;
}

export interface Ga4SummaryMetrics {
  totalVisitors: number;
  totalSessions: number;
  pageViews: number;
}

export interface Ga4TrafficSource {
  channel: string;
  sessions: number;
}

export interface Ga4TopPage {
  pagePath: string;
  pageViews: number;
}

export interface Ga4DeviceBreakdown {
  desktop: number;
  mobile: number;
  tablet: number;
}

export interface Ga4AnalyticsResult {
  dateRange: Ga4DateRange;
  metrics: Ga4SummaryMetrics;
  trafficSources: Ga4TrafficSource[];
  topPages: Ga4TopPage[];
  deviceBreakdown: Ga4DeviceBreakdown;
}

interface Ga4Config {
  propertyId: string;
  clientEmail: string;
  privateKey: string;
}

class Ga4ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "Ga4ValidationError";
  }
}

const REQUEST_TIMEOUT_MS = 10_000;
const TOP_PAGES_LIMIT = 10;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const NUMERIC_PROPERTY_ID_PATTERN = /^\d+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function isEmptyArray(value: unknown): boolean {
  return Array.isArray(value) && value.length === 0;
}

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
    throw new Ga4ValidationError(
      "Invalid startDate: must be a valid YYYY-MM-DD date.",
    );
  }

  if (!isValidIsoDate(endDate)) {
    throw new Ga4ValidationError(
      "Invalid endDate: must be a valid YYYY-MM-DD date.",
    );
  }

  if (startDate > endDate) {
    throw new Ga4ValidationError(
      "Invalid date range: startDate cannot be later than endDate.",
    );
  }
}

function getValidatedGa4Config(): Ga4Config {
  const propertyId = process.env.GA4_PROPERTY_ID?.trim() ?? "";
  const clientEmail = process.env.GA4_CLIENT_EMAIL?.trim() ?? "";
  const rawPrivateKey = process.env.GA4_PRIVATE_KEY ?? "";
  const privateKey = rawPrivateKey.replace(/\\n/g, "\n").trim();

  if (!propertyId || !clientEmail || !privateKey) {
    throw new Ga4ValidationError("GA4 integration is not configured.");
  }

  if (!NUMERIC_PROPERTY_ID_PATTERN.test(propertyId)) {
    throw new Ga4ValidationError(
      "GA4_PROPERTY_ID must be a valid numeric GA4 property ID.",
    );
  }

  if (!EMAIL_PATTERN.test(clientEmail)) {
    throw new Ga4ValidationError("GA4 service account email is invalid.");
  }

  return {
    propertyId,
    clientEmail,
    privateKey,
  };
}

function parseNonNegativeIntegerMetric(
  value: unknown,
  metricName: string,
): number {
  if (typeof value !== "string") {
    throw new Ga4ValidationError(`Invalid GA4 metric value for ${metricName}.`);
  }

  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new Ga4ValidationError(
      `Malformed GA4 metric value for ${metricName}.`,
    );
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    throw new Ga4ValidationError(`Unsafe GA4 metric value for ${metricName}.`);
  }

  return parsed;
}

function getValidatedReportRows(
  report: unknown,
  expectedDimensions: readonly string[],
  expectedMetrics: readonly string[],
  reportLabel: string,
  allowEmptyReport = false,
): Record<string, unknown>[] {
  if (!isRecord(report)) {
    throw new Ga4ValidationError(`Invalid GA4 ${reportLabel} report object.`);
  }

  if (
    allowEmptyReport &&
    isEmptyArray(report.dimensionHeaders) &&
    isEmptyArray(report.metricHeaders) &&
    (report.rows === undefined ||
      report.rows === null ||
      isEmptyArray(report.rows))
  ) {
    return [];
  }

  if (!Array.isArray(report.dimensionHeaders)) {
    throw new Ga4ValidationError(
      `Missing or invalid GA4 ${reportLabel} dimension headers.`,
    );
  }

  if (report.dimensionHeaders.length !== expectedDimensions.length) {
    throw new Ga4ValidationError(
      `Unexpected GA4 ${reportLabel} dimension header count.`,
    );
  }

  for (let i = 0; i < expectedDimensions.length; i++) {
    const header = report.dimensionHeaders[i];
    if (!isRecord(header) || header.name !== expectedDimensions[i]) {
      throw new Ga4ValidationError(
        `Unexpected GA4 ${reportLabel} dimension header.`,
      );
    }
  }

  if (!Array.isArray(report.metricHeaders)) {
    throw new Ga4ValidationError(
      `Missing or invalid GA4 ${reportLabel} metric headers.`,
    );
  }

  if (report.metricHeaders.length !== expectedMetrics.length) {
    throw new Ga4ValidationError(
      `Unexpected GA4 ${reportLabel} metric header count.`,
    );
  }

  for (let i = 0; i < expectedMetrics.length; i++) {
    const header = report.metricHeaders[i];
    if (!isRecord(header) || header.name !== expectedMetrics[i]) {
      throw new Ga4ValidationError(
        `Unexpected GA4 ${reportLabel} metric header.`,
      );
    }
  }

  if (report.rows === undefined || report.rows === null) {
    return [];
  }

  if (!Array.isArray(report.rows)) {
    throw new Ga4ValidationError(`Invalid GA4 ${reportLabel} rows payload.`);
  }

  const validatedRows: Record<string, unknown>[] = [];
  for (const row of report.rows) {
    if (!isRecord(row)) {
      throw new Ga4ValidationError(`Invalid GA4 ${reportLabel} row entry.`);
    }

    const dimensionValues = row.dimensionValues;
    if (expectedDimensions.length === 0) {
      if (
        dimensionValues !== undefined &&
        dimensionValues !== null &&
        (!Array.isArray(dimensionValues) || dimensionValues.length !== 0)
      ) {
        throw new Ga4ValidationError(
          `Unexpected dimension values in GA4 ${reportLabel} report.`,
        );
      }
    } else if (
      !Array.isArray(dimensionValues) ||
      dimensionValues.length !== expectedDimensions.length
    ) {
      throw new Ga4ValidationError(
        `Missing or invalid dimension values in GA4 ${reportLabel} report.`,
      );
    }

    const metricValues = row.metricValues;
    if (
      !Array.isArray(metricValues) ||
      metricValues.length !== expectedMetrics.length
    ) {
      throw new Ga4ValidationError(
        `Missing or invalid metric values in GA4 ${reportLabel} report.`,
      );
    }

    validatedRows.push(row);
  }

  return validatedRows;
}

function getRowDimensionString(
  row: Record<string, unknown>,
  index: number,
  dimensionName: string,
): string {
  const dimensionValues = row.dimensionValues;
  if (!Array.isArray(dimensionValues)) {
    throw new Ga4ValidationError(
      `Missing GA4 dimension values for ${dimensionName}.`,
    );
  }

  const cell = dimensionValues[index];
  if (!isRecord(cell) || typeof cell.value !== "string") {
    throw new Ga4ValidationError(
      `Invalid GA4 dimension value for ${dimensionName}.`,
    );
  }

  const trimmed = cell.value.trim();
  if (!trimmed) {
    throw new Ga4ValidationError(
      `Empty GA4 dimension value for ${dimensionName}.`,
    );
  }

  return trimmed;
}

function getRowMetricNumber(
  row: Record<string, unknown>,
  index: number,
  metricName: string,
): number {
  const metricValues = row.metricValues;
  if (!Array.isArray(metricValues)) {
    throw new Ga4ValidationError(
      `Missing GA4 metric values for ${metricName}.`,
    );
  }

  const cell = metricValues[index];
  if (!isRecord(cell)) {
    throw new Ga4ValidationError(`Invalid GA4 metric entry for ${metricName}.`);
  }

  return parseNonNegativeIntegerMetric(cell.value, metricName);
}

function sanitizeGa4ApiError(error: unknown): Error {
  if (error instanceof Ga4ValidationError) {
    return error;
  }

  if (isRecord(error) && typeof error.code === "number") {
    switch (error.code) {
      case 16:
        return new Error(
          "GA4 authentication failed. Please verify service account credentials.",
        );
      case 7:
        return new Error(
          "GA4 property access denied for the configured service account.",
        );
      case 5:
        return new Error("GA4 property was not found.");
      case 3:
        return new Error("GA4 rejected the analytics report request.");
      case 8:
        return new Error(
          "GA4 analytics quota exceeded. Please try again later.",
        );
      case 4:
        return new Error("GA4 analytics request timed out.");
      case 14:
        return new Error("GA4 analytics service is temporarily unavailable.");
      default:
        break;
    }
  }

  if (error instanceof Error) {
    const message = error.message;
    if (
      /unauthenticated|invalid_grant|credential|private key|pem|asn1|decod|oauth|jwt/i.test(
        message,
      )
    ) {
      return new Error(
        "GA4 authentication failed. Please verify service account credentials.",
      );
    }

    if (/permission|forbidden|access/i.test(message)) {
      return new Error(
        "GA4 property access denied for the configured service account.",
      );
    }

    if (
      /network|enotfound|econnrefused|econnreset|etimedout|socket|dns/i.test(
        message,
      )
    ) {
      return new Error("Unable to reach the GA4 analytics service.");
    }
  }

  return new Error("Failed to retrieve GA4 analytics data.");
}

export async function getGa4Analytics(
  startDate: string,
  endDate: string,
): Promise<Ga4AnalyticsResult | null> {
  validateDateRange(startDate, endDate);

  const { propertyId, clientEmail, privateKey } = getValidatedGa4Config();

  let rawSummaryResponse: unknown;
  let rawBatchResponse: unknown;
  let client: BetaAnalyticsDataClient | null = null;

  try {
    client = new BetaAnalyticsDataClient({
      credentials: {
        client_email: clientEmail,
        private_key: privateKey,
      },
    });

    // Summary report: Run separately to avoid the empty-header
    // response previously observed in batchRunReports().
    const [summaryResult, batchResult] = await Promise.all([
      client.runReport(
        {
          property: `properties/${propertyId}`,
          dateRanges: [{ startDate, endDate }],
          metrics: [
            { name: "totalUsers" },
            { name: "sessions" },
            { name: "screenPageViews" },
          ],
        },
        { timeout: REQUEST_TIMEOUT_MS },
      ),

      // Remaining three reports stay in one batch.
      client.batchRunReports(
        {
          property: `properties/${propertyId}`,
          requests: [
            // Report 1: Traffic Sources
            {
              dateRanges: [{ startDate, endDate }],
              dimensions: [{ name: "sessionDefaultChannelGroup" }],
              metrics: [{ name: "sessions" }],
              orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
            },

            // Report 2: Top Pages
            {
              dateRanges: [{ startDate, endDate }],
              dimensions: [{ name: "pagePath" }],
              metrics: [{ name: "screenPageViews" }],
              orderBys: [
                { metric: { metricName: "screenPageViews" }, desc: true },
              ],
              limit: TOP_PAGES_LIMIT,
            },

            // Report 3: Device Breakdown
            {
              dateRanges: [{ startDate, endDate }],
              dimensions: [{ name: "deviceCategory" }],
              metrics: [{ name: "totalUsers" }],
            },
          ],
        },
        { timeout: REQUEST_TIMEOUT_MS },
      ),
    ]);

    rawSummaryResponse = Array.isArray(summaryResult)
      ? summaryResult[0]
      : summaryResult;

    rawBatchResponse = Array.isArray(batchResult)
      ? batchResult[0]
      : batchResult;
  } catch (error) {
    throw sanitizeGa4ApiError(error);
  } finally {
    if (client) {
      await client.close().catch(() => undefined);
    }
  }

  // Validate the separately retrieved summary report.
  const summaryRows = getValidatedReportRows(
    rawSummaryResponse,
    [],
    ["totalUsers", "sessions", "screenPageViews"],
    "summary",
    true,
  );

  // Validate the three reports returned by batchRunReports().
  if (!isRecord(rawBatchResponse) || !Array.isArray(rawBatchResponse.reports)) {
    throw new Error("GA4 returned an invalid batch report response.");
  }

  if (rawBatchResponse.reports.length !== 3) {
    throw new Error(
      `GA4 returned ${rawBatchResponse.reports.length} reports; expected 3.`,
    );
  }

  const [trafficSourcesReport, topPagesReport, deviceBreakdownReport] =
    rawBatchResponse.reports;

  const trafficRows = getValidatedReportRows(
    trafficSourcesReport,
    ["sessionDefaultChannelGroup"],
    ["sessions"],
    "traffic sources",
  );

  const topPagesRows = getValidatedReportRows(
    topPagesReport,
    ["pagePath"],
    ["screenPageViews"],
    "top pages",
  );

  const deviceRows = getValidatedReportRows(
    deviceBreakdownReport,
    ["deviceCategory"],
    ["totalUsers"],
    "device breakdown",
  );

  // Return null only when all four reports contain no data.
  if (
    summaryRows.length === 0 &&
    trafficRows.length === 0 &&
    topPagesRows.length === 0 &&
    deviceRows.length === 0
  ) {
    return null;
  }

  if (summaryRows.length !== 1) {
    throw new Error(
      "GA4 summary report returned an unexpected number of rows.",
    );
  }

  const summaryRow = summaryRows[0];

  if (!summaryRow) {
    throw new Error("GA4 summary report row is missing.");
  }

  const metrics: Ga4SummaryMetrics = {
    totalVisitors: getRowMetricNumber(summaryRow, 0, "totalUsers"),
    totalSessions: getRowMetricNumber(summaryRow, 1, "sessions"),
    pageViews: getRowMetricNumber(summaryRow, 2, "screenPageViews"),
  };

  const trafficSources: Ga4TrafficSource[] = trafficRows.map((row) => ({
    channel: getRowDimensionString(row, 0, "sessionDefaultChannelGroup"),
    sessions: getRowMetricNumber(row, 0, "sessions"),
  }));

  const topPages: Ga4TopPage[] = topPagesRows
    .slice(0, TOP_PAGES_LIMIT)
    .map((row) => ({
      pagePath: getRowDimensionString(row, 0, "pagePath"),
      pageViews: getRowMetricNumber(row, 0, "screenPageViews"),
    }));

  const deviceBreakdown: Ga4DeviceBreakdown = {
    desktop: 0,
    mobile: 0,
    tablet: 0,
  };

  for (const row of deviceRows) {
    const category = getRowDimensionString(
      row,
      0,
      "deviceCategory",
    ).toLowerCase();

    const users = getRowMetricNumber(row, 0, "totalUsers");

    if (category === "desktop") {
      const next = deviceBreakdown.desktop + users;

      if (!Number.isSafeInteger(next)) {
        throw new Error("GA4 desktop user count exceeded safe integer range.");
      }

      deviceBreakdown.desktop = next;
    } else if (category === "mobile") {
      const next = deviceBreakdown.mobile + users;

      if (!Number.isSafeInteger(next)) {
        throw new Error("GA4 mobile user count exceeded safe integer range.");
      }

      deviceBreakdown.mobile = next;
    } else if (category === "tablet") {
      const next = deviceBreakdown.tablet + users;

      if (!Number.isSafeInteger(next)) {
        throw new Error("GA4 tablet user count exceeded safe integer range.");
      }

      deviceBreakdown.tablet = next;
    }
    // Unsupported device categories are intentionally ignored.
  }

  return {
    dateRange: { startDate, endDate },
    metrics,
    trafficSources,
    topPages,
    deviceBreakdown,
  };
}
