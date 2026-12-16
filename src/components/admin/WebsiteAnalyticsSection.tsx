"use client";

import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  AnalyticsDateRange,
  AnalyticsDeviceBreakdown,
  AnalyticsErrorResponse,
  AnalyticsMetrics,
  AnalyticsSuccessResponse,
  AnalyticsTopPage,
  AnalyticsTrafficSource,
} from "@/lib/analytics/types";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isValidCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const parts = value.split("-");
  if (parts.length !== 3) {
    return false;
  }

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const utcDate = new Date(0);
  utcDate.setUTCHours(0, 0, 0, 0);
  utcDate.setUTCFullYear(year, month - 1, day);

  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

function isValidDateRange(value: unknown): value is AnalyticsDateRange {
  if (!isPlainObject(value)) {
    return false;
  }

  return (
    typeof value.startDate === "string" &&
    typeof value.endDate === "string" &&
    isValidCalendarDate(value.startDate) &&
    isValidCalendarDate(value.endDate)
  );
}

function isValidMetrics(value: unknown): value is AnalyticsMetrics {
  if (!isPlainObject(value)) {
    return false;
  }

  return (
    isFiniteNonNegativeNumber(value.totalVisitors) &&
    isFiniteNonNegativeNumber(value.totalSessions) &&
    isFiniteNonNegativeNumber(value.pageViews) &&
    isFiniteNonNegativeNumber(value.totalLeads) &&
    isFiniteNonNegativeNumber(value.conversionRate)
  );
}

function isValidTrafficSource(value: unknown): value is AnalyticsTrafficSource {
  if (!isPlainObject(value)) {
    return false;
  }

  return (
    typeof value.channel === "string" &&
    isFiniteNonNegativeNumber(value.sessions)
  );
}

function isValidTopPage(value: unknown): value is AnalyticsTopPage {
  if (!isPlainObject(value)) {
    return false;
  }

  return (
    typeof value.pagePath === "string" &&
    isFiniteNonNegativeNumber(value.pageViews)
  );
}

function isValidDeviceBreakdown(
  value: unknown,
): value is AnalyticsDeviceBreakdown {
  if (!isPlainObject(value)) {
    return false;
  }

  return (
    isFiniteNonNegativeNumber(value.desktop) &&
    isFiniteNonNegativeNumber(value.mobile) &&
    isFiniteNonNegativeNumber(value.tablet)
  );
}

function isValidAnalyticsSuccessResponse(
  value: unknown,
): value is AnalyticsSuccessResponse {
  if (!isPlainObject(value) || value.success !== true) {
    return false;
  }

  return (
    isValidDateRange(value.dateRange) &&
    isValidMetrics(value.metrics) &&
    Array.isArray(value.trafficSources) &&
    value.trafficSources.every(isValidTrafficSource) &&
    Array.isArray(value.topPages) &&
    value.topPages.every(isValidTopPage) &&
    isValidDeviceBreakdown(value.deviceBreakdown)
  );
}

function isValidAnalyticsErrorResponse(
  value: unknown,
): value is AnalyticsErrorResponse {
  if (!isPlainObject(value) || value.success !== false) {
    return false;
  }

  return typeof value.error === "string";
}

function formatCount(value: number): string {
  try {
    return new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return String(value);
  }
}

function formatConversionRate(value: number): string {
  try {
    const formatted = new Intl.NumberFormat(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);
    return `${formatted}%`;
  } catch {
    return `${value}%`;
  }
}

function computeRelativeWidthPercent(value: number, maxValue: number): number {
  if (maxValue <= 0 || value <= 0) {
    return 0;
  }

  return Math.min(100, Math.max(0, (value / maxValue) * 100));
}

function getSafeApiErrorMessage(status: number): string {
  if (status === 400) {
    return "Please select a valid Start Date and End Date where Start Date is not later than End Date.";
  }

  if (status === 502) {
    return "Analytics services are temporarily unavailable. Please try again shortly.";
  }

  return "Unable to load analytics data right now. Please try again.";
}

const WebsiteAnalyticsSection = memo(function WebsiteAnalyticsSection() {
  const router = useRouter();

  const [analyticsData, setAnalyticsData] =
    useState<AnalyticsSuccessResponse | null>(null);
  const [appliedRange, setAppliedRange] = useState<AnalyticsDateRange | null>(
    null,
  );
  const [startDateInput, setStartDateInput] = useState("");
  const [endDateInput, setEndDateInput] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [emptyMessage, setEmptyMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [validationError, setValidationError] = useState("");

  const activeControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number | null>(null);
  const latestCoordsRef = useRef<{ x: number; y: number } | null>(null);

  const fetchAnalytics = useCallback(
    async (range: AnalyticsDateRange | null) => {
      if (isFetchingRef.current) {
        return;
      }

      if (activeControllerRef.current) {
        activeControllerRef.current.abort();
      }

      const controller = new AbortController();
      activeControllerRef.current = controller;
      isFetchingRef.current = true;

      setIsLoading(true);
      setErrorMessage("");
      setEmptyMessage("");

      try {
        let endpoint = "/api/admin/analytics";
        if (range !== null) {
          const params = new URLSearchParams({
            startDate: range.startDate,
            endDate: range.endDate,
          });
          endpoint = `/api/admin/analytics?${params.toString()}`;
        }

        const response = await fetch(endpoint, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        if (response.status === 401) {
          router.replace("/admin/login");
          router.refresh();
          return;
        }

        let parsed: unknown = null;
        try {
          parsed = await response.json();
        } catch {
          parsed = null;
        }

        if (controller.signal.aborted) {
          return;
        }

        if (!response.ok) {
          setAnalyticsData(null);
          setEmptyMessage("");
          setErrorMessage(getSafeApiErrorMessage(response.status));
          return;
        }

        if (isValidAnalyticsSuccessResponse(parsed)) {
          setAnalyticsData(parsed);
          setAppliedRange(parsed.dateRange);
          setStartDateInput(parsed.dateRange.startDate);
          setEndDateInput(parsed.dateRange.endDate);
          setEmptyMessage("");
          setErrorMessage("");
          return;
        }

        if (isValidAnalyticsErrorResponse(parsed)) {
          setAnalyticsData(null);
          setErrorMessage("");
          setEmptyMessage(
            parsed.error.trim() ||
              "Analytics data is not available for the selected date range yet.",
          );
          return;
        }

        setAnalyticsData(null);
        setEmptyMessage("");
        setErrorMessage(
          "Unable to load analytics data right now. Please try again.",
        );
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }

        setAnalyticsData(null);
        setEmptyMessage("");
        setErrorMessage(
          "Network error while loading analytics data. Please try again.",
        );
      } finally {
        if (activeControllerRef.current === controller) {
          activeControllerRef.current = null;
          isFetchingRef.current = false;
          if (!controller.signal.aborted) {
            setIsLoading(false);
          }
        }
      }
    },
    [router],
  );

  useEffect(() => {
    void fetchAnalytics(null);

    return () => {
      if (activeControllerRef.current) {
        activeControllerRef.current.abort();
        activeControllerRef.current = null;
      }
      isFetchingRef.current = false;

      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [fetchAnalytics]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    latestCoordsRef.current = { x: e.clientX, y: e.clientY };

    if (rafIdRef.current !== null) return;

    rafIdRef.current = requestAnimationFrame(() => {
      rafIdRef.current = null;
      const card = cardRef.current;
      const spotlight = spotlightRef.current;
      const coords = latestCoordsRef.current;
      if (!card || !spotlight || !coords) return;

      const rect = card.getBoundingClientRect();
      spotlight.style.setProperty("--spotlight-x", `${coords.x - rect.left}px`);
      spotlight.style.setProperty("--spotlight-y", `${coords.y - rect.top}px`);
    });
  };

  const handlePointerLeave = () => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    latestCoordsRef.current = null;
  };

  const handleApplyDateRange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isLoading || isFetchingRef.current) {
      return;
    }

    const trimmedStart = startDateInput.trim();
    const trimmedEnd = endDateInput.trim();

    if (!trimmedStart || !trimmedEnd) {
      setValidationError("Please select both a Start Date and an End Date.");
      return;
    }

    if (
      !isValidCalendarDate(trimmedStart) ||
      !isValidCalendarDate(trimmedEnd)
    ) {
      setValidationError(
        "Please enter valid calendar dates in YYYY-MM-DD format.",
      );
      return;
    }

    if (trimmedStart > trimmedEnd) {
      setValidationError("Start Date cannot be later than End Date.");
      return;
    }

    setValidationError("");
    const nextRange: AnalyticsDateRange = {
      startDate: trimmedStart,
      endDate: trimmedEnd,
    };
    setAppliedRange(nextRange);
    void fetchAnalytics(nextRange);
  };

  const handleRefresh = () => {
    if (isLoading || isFetchingRef.current) {
      return;
    }

    setValidationError("");
    void fetchAnalytics(appliedRange);
  };

  const kpiCards = analyticsData
    ? [
        {
          label: "Total Visitors",
          value: formatCount(analyticsData.metrics.totalVisitors),
          accentClass: "text-cyan-300",
        },
        {
          label: "Total Sessions",
          value: formatCount(analyticsData.metrics.totalSessions),
          accentClass: "text-indigo-300",
        },
        {
          label: "Page Views",
          value: formatCount(analyticsData.metrics.pageViews),
          accentClass: "text-sky-300",
        },
        {
          label: "Total Leads",
          value: formatCount(analyticsData.metrics.totalLeads),
          accentClass: "text-emerald-300",
        },
        {
          label: "Conversion Rate",
          value: formatConversionRate(analyticsData.metrics.conversionRate),
          accentClass: "text-cyan-200",
        },
      ]
    : [];

  const maxTrafficSessions = analyticsData
    ? analyticsData.trafficSources.reduce(
        (max, source) => (source.sessions > max ? source.sessions : max),
        0,
      )
    : 0;

  const deviceEntries = analyticsData
    ? [
        {
          label: "Desktop",
          value: analyticsData.deviceBreakdown.desktop,
          barClass: "from-indigo-400 to-cyan-400",
        },
        {
          label: "Mobile",
          value: analyticsData.deviceBreakdown.mobile,
          barClass: "from-cyan-400 to-sky-400",
        },
        {
          label: "Tablet",
          value: analyticsData.deviceBreakdown.tablet,
          barClass: "from-indigo-300 to-indigo-500",
        },
      ]
    : [];

  const maxDeviceCount = deviceEntries.reduce(
    (max, item) => (item.value > max ? item.value : max),
    0,
  );

  return (
    <div className="sm:col-span-2">
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="admin-fade-up admin-delay-300 group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B1220]/70 p-6 backdrop-blur-md transition-[border-color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-indigo-400/40 hover:bg-[#0E172A]/80 hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)] motion-reduce:transition-none"
      >
        {/* Interactive Cursor Spotlight */}
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100 motion-reduce:hidden"
          style={{
            background:
              "radial-gradient(380px circle at var(--spotlight-x, 0px) var(--spotlight-y, 0px), rgba(129, 140, 248, 0.14), transparent 65%)",
          }}
        />

        {/* Top Glass Highlight Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
        />

        <div className="relative z-10 flex h-full flex-col justify-between">
          {/* Header & Date Range Controls */}
          <div className="flex flex-col gap-5 border-b border-white/10 pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-400/10 text-indigo-400 transition-[transform,border-color] duration-300 group-hover:scale-105 group-hover:border-indigo-400/40 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 3v18h18"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 15l4-4 3 3 6-7"
                  />
                </svg>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-semibold tracking-tight text-white">
                    Website Analytics
                  </h2>
                  {analyticsData && (
                    <span className="inline-flex items-center rounded-full border border-indigo-400/25 bg-indigo-400/10 px-2.5 py-0.5 text-xs font-medium text-indigo-200">
                      {analyticsData.dateRange.startDate} to{" "}
                      {analyticsData.dateRange.endDate}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-gray-400">
                  Monitor website activity, traffic sources, top pages, devices,
                  and lead conversion performance.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleApplyDateRange}
              noValidate
              className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
            >
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="analytics-start-date"
                  className="text-xs font-medium text-gray-400"
                >
                  Start Date
                </label>
                <input
                  id="analytics-start-date"
                  type="date"
                  value={startDateInput}
                  max={endDateInput || undefined}
                  onChange={(e) => {
                    setStartDateInput(e.target.value);
                    if (validationError) setValidationError("");
                  }}
                  disabled={isLoading}
                  className="rounded-xl border border-white/10 bg-[#070B14]/80 px-3 py-2 text-xs font-medium text-white outline-none transition-[border-color,background-color,box-shadow] duration-200 [color-scheme:dark] focus:border-indigo-400/60 focus:bg-[#070B14] focus:ring-2 focus:ring-indigo-400/20 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="analytics-end-date"
                  className="text-xs font-medium text-gray-400"
                >
                  End Date
                </label>
                <input
                  id="analytics-end-date"
                  type="date"
                  value={endDateInput}
                  min={startDateInput || undefined}
                  onChange={(e) => {
                    setEndDateInput(e.target.value);
                    if (validationError) setValidationError("");
                  }}
                  disabled={isLoading}
                  className="rounded-xl border border-white/10 bg-[#070B14]/80 px-3 py-2 text-xs font-medium text-white outline-none transition-[border-color,background-color,box-shadow] duration-200 [color-scheme:dark] focus:border-indigo-400/60 focus:bg-[#070B14] focus:ring-2 focus:ring-indigo-400/20 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-400/15 px-3.5 py-2 text-xs font-medium text-indigo-200 transition-[background-color,border-color,color,transform] duration-200 hover:border-indigo-400/50 hover:bg-indigo-400/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  Apply
                </button>

                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isLoading}
                  aria-busy={isLoading}
                  className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-2 text-xs font-medium text-cyan-200 transition-[background-color,border-color,color,transform] duration-200 hover:border-cyan-400/45 hover:bg-cyan-400/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <svg
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 text-cyan-300 ${
                      isLoading ? "animate-spin motion-reduce:animate-none" : ""
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 12a9 9 0 11-2.64-6.36"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 3v6h-6"
                    />
                  </svg>
                  <span>{isLoading ? "Refreshing..." : "Refresh"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Client-Side Date Validation Banner */}
          {validationError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-200"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-amber-300"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{validationError}</span>
            </div>
          )}

          {/* Body Content */}
          <div className="mt-5">
            {isLoading ? (
              <div role="status" aria-live="polite" className="space-y-5">
                <p className="text-xs font-medium text-indigo-300/90">
                  Loading website analytics...
                </p>

                {/* KPI Skeleton Grid */}
                <div
                  aria-hidden="true"
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
                >
                  {[0, 1, 2, 3, 4].map((index) => (
                    <div
                      key={index}
                      className="animate-pulse rounded-xl border border-white/10 bg-[#070B14]/60 p-4 motion-reduce:animate-none"
                    >
                      <div className="h-3 w-24 rounded bg-white/10" />
                      <div className="mt-3 h-7 w-20 rounded bg-white/10" />
                    </div>
                  ))}
                </div>

                {/* Breakdown Skeleton Panels */}
                <div aria-hidden="true" className="grid gap-5 lg:grid-cols-3">
                  {[0, 1, 2].map((panel) => (
                    <div
                      key={panel}
                      className="animate-pulse rounded-xl border border-white/10 bg-[#070B14]/60 p-4 motion-reduce:animate-none"
                    >
                      <div className="h-4 w-32 rounded bg-white/10" />
                      <div className="mt-4 space-y-3">
                        <div className="h-3 w-full rounded bg-white/[0.07]" />
                        <div className="h-2 w-4/5 rounded bg-white/[0.05]" />
                        <div className="h-3 w-full rounded bg-white/[0.07]" />
                        <div className="h-2 w-3/5 rounded bg-white/[0.05]" />
                        <div className="h-3 w-full rounded bg-white/[0.07]" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : errorMessage ? (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-4 text-sm text-red-200 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-2.5">
                  <svg
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>{errorMessage}</span>
                </div>

                <button
                  type="button"
                  onClick={handleRefresh}
                  className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-500/15 px-3.5 py-1.5 text-xs font-medium text-red-100 transition-colors duration-200 hover:border-red-400/50 hover:bg-red-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] motion-reduce:transition-none"
                >
                  Retry
                </button>
              </div>
            ) : emptyMessage ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#070B14]/45 px-6 py-10 text-center">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-400/10 text-indigo-300">
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 3v18h18"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 15l4-4 3 3 6-7"
                    />
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-white">
                  No analytics data available
                </h3>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-gray-400">
                  {emptyMessage}
                </p>
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-indigo-400/30 bg-indigo-400/10 px-4 py-2 text-xs font-medium text-indigo-200 transition-[background-color,border-color,color] duration-200 hover:border-indigo-400/50 hover:bg-indigo-400/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] motion-reduce:transition-none"
                >
                  Refresh
                </button>
              </div>
            ) : analyticsData ? (
              <div className="space-y-6">
                {/* 5 KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {kpiCards.map((card) => (
                    <div
                      key={card.label}
                      className="rounded-xl border border-white/10 bg-[#070B14]/65 p-4 transition-colors duration-200 hover:border-indigo-400/25 motion-reduce:transition-none"
                    >
                      <p className="text-xs font-medium text-gray-400">
                        {card.label}
                      </p>
                      <p
                        className={`mt-2 text-2xl font-semibold tracking-tight ${card.accentClass}`}
                      >
                        {card.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Detailed Breakdown Panels */}
                <div className="grid gap-5 lg:grid-cols-3">
                  {/* Traffic Sources */}
                  <div className="rounded-xl border border-white/10 bg-[#070B14]/60 p-4">
                    <h3 className="text-sm font-semibold text-white">
                      Traffic Sources
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-400">
                      Sessions by acquisition channel
                    </p>

                    {analyticsData.trafficSources.length === 0 ? (
                      <p className="mt-4 text-xs text-gray-500">
                        No traffic source data for this period.
                      </p>
                    ) : (
                      <ul className="mt-4 space-y-3">
                        {analyticsData.trafficSources.map((source, index) => {
                          const barWidth = computeRelativeWidthPercent(
                            source.sessions,
                            maxTrafficSessions,
                          );

                          return (
                            <li
                              key={`${source.channel}-${index}`}
                              className="space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-3 text-xs">
                                <span className="min-w-0 truncate font-medium text-gray-200">
                                  {source.channel || "Unknown"}
                                </span>
                                <span className="shrink-0 font-medium text-cyan-300">
                                  {formatCount(source.sessions)}
                                </span>
                              </div>
                              <div
                                aria-hidden="true"
                                className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]"
                              >
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400 transition-[width] duration-300 motion-reduce:transition-none"
                                  style={{ width: `${barWidth}%` }}
                                />
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  {/* Top Pages */}
                  <div className="rounded-xl border border-white/10 bg-[#070B14]/60 p-4">
                    <h3 className="text-sm font-semibold text-white">
                      Top Pages
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-400">
                      Most viewed paths in selected range
                    </p>

                    {analyticsData.topPages.length === 0 ? (
                      <p className="mt-4 text-xs text-gray-500">
                        No page view data for this period.
                      </p>
                    ) : (
                      <ol className="mt-4 space-y-2.5">
                        {analyticsData.topPages.map((page, index) => (
                          <li
                            key={`${page.pagePath}-${index}`}
                            className="flex items-start justify-between gap-3 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2"
                          >
                            <span
                              title={page.pagePath}
                              className="min-w-0 flex-1 break-all font-mono text-xs leading-relaxed text-gray-200"
                            >
                              {page.pagePath || "/"}
                            </span>
                            <span className="shrink-0 rounded-md border border-indigo-400/20 bg-indigo-400/10 px-2 py-0.5 text-xs font-medium text-indigo-200">
                              {formatCount(page.pageViews)}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  {/* Device Breakdown */}
                  <div className="rounded-xl border border-white/10 bg-[#070B14]/60 p-4">
                    <h3 className="text-sm font-semibold text-white">
                      Device Breakdown
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-400">
                      Distribution across device categories
                    </p>

                    <ul className="mt-4 space-y-3.5">
                      {deviceEntries.map((device) => {
                        const barWidth = computeRelativeWidthPercent(
                          device.value,
                          maxDeviceCount,
                        );

                        return (
                          <li key={device.label} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-3 text-xs">
                              <span className="font-medium text-gray-200">
                                {device.label}
                              </span>
                              <span className="font-medium text-indigo-200">
                                {formatCount(device.value)}
                              </span>
                            </div>
                            <div
                              aria-hidden="true"
                              className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]"
                            >
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${device.barClass} transition-[width] duration-300 motion-reduce:transition-none`}
                                style={{ width: `${barWidth}%` }}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Footer Status */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-4 text-xs">
            <span className="inline-flex items-center gap-2 font-medium text-cyan-400">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-indigo-400"
              />
              {isLoading
                ? "Fetching analytics..."
                : analyticsData
                  ? `Showing ${analyticsData.dateRange.startDate} to ${analyticsData.dateRange.endDate}`
                  : emptyMessage
                    ? "No data for selected range"
                    : errorMessage
                      ? "Unable to load analytics"
                      : "Ready"}
            </span>
            <span className="text-gray-500">GA4 + CRM Analytics</span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default WebsiteAnalyticsSection;
