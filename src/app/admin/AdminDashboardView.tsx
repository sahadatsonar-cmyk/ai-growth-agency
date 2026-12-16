"use client";

import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import WebsiteAnalyticsSection from "@/components/admin/WebsiteAnalyticsSection";
import SystemSettingsSection from "@/components/admin/SystemSettingsSection";

const ALLOWED_LEAD_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Won",
  "Lost",
] as const;

const DEFAULT_PAGE_SIZE = 100;

type AllowedLeadStatus = (typeof ALLOWED_LEAD_STATUSES)[number];

interface CardSpotlightProps {
  children: React.ReactNode;
  delayClass?: string;
  accentColor?: "cyan" | "indigo" | "emerald";
  disableLift?: boolean;
}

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

interface IndexedLead {
  key: string;
  lead: LeadRecord;
}

interface LeadsApiResponse {
  success?: boolean;
  page?: unknown;
  pageSize?: unknown;
  totalLeads?: unknown;
  hasMore?: unknown;
  leads?: unknown;
  message?: string;
}

interface ValidatedLeadsApiResponse {
  success: true;
  page: number;
  pageSize: number;
  totalLeads: number;
  hasMore: boolean;
  leads: unknown[];
  message?: string;
}

interface UpdateStatusApiResponse {
  success?: boolean;
  message?: string;
  leadId?: unknown;
  status?: unknown;
}

interface LeadFeedback {
  type: "success" | "error";
  message: string;
}

function toSafeText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function isAllowedLeadStatus(value: string): value is AllowedLeadStatus {
  return (ALLOWED_LEAD_STATUSES as readonly string[]).includes(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isValidLeadsApiResponse(
  responseOk: boolean,
  parsed: LeadsApiResponse | null,
): parsed is ValidatedLeadsApiResponse {
  return Boolean(
    responseOk &&
    parsed &&
    parsed.success === true &&
    Array.isArray(parsed.leads) &&
    isPositiveInteger(parsed.page) &&
    isPositiveInteger(parsed.pageSize) &&
    parsed.pageSize <= DEFAULT_PAGE_SIZE &&
    isNonNegativeInteger(parsed.totalLeads) &&
    typeof parsed.hasMore === "boolean",
  );
}

function normalizeClientLead(item: unknown): LeadRecord | null {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    return null;
  }

  const record = item as Record<string, unknown>;

  return {
    leadId: toSafeText(record.leadId),
    createdAt: toSafeText(record.createdAt),
    name: toSafeText(record.name),
    email: toSafeText(record.email),
    business: toSafeText(record.business),
    service: toSafeText(record.service),
    message: toSafeText(record.message),
    status: toSafeText(record.status),
  };
}

function getLeadDeduplicationKey(lead: LeadRecord): string {
  if (lead.leadId) {
    return `id:${lead.leadId}`;
  }

  return `fallback:${[
    lead.createdAt,
    lead.email.toLowerCase(),
    lead.name,
    lead.business,
    lead.service,
    lead.message,
  ].join("|")}`;
}

function mergeUniqueLeads(
  existingLeads: LeadRecord[],
  incomingLeads: LeadRecord[],
): LeadRecord[] {
  const seenKeys = new Set(existingLeads.map(getLeadDeduplicationKey));
  const uniqueIncoming: LeadRecord[] = [];

  for (const lead of incomingLeads) {
    const dedupKey = getLeadDeduplicationKey(lead);
    if (!seenKeys.has(dedupKey)) {
      seenKeys.add(dedupKey);
      uniqueIncoming.push(lead);
    }
  }

  if (existingLeads.length === 0) {
    return uniqueIncoming;
  }

  if (uniqueIncoming.length === 0) {
    return existingLeads;
  }

  return [...existingLeads, ...uniqueIncoming];
}

function formatLeadDate(value: string): string {
  if (!value) return "Date unavailable";

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  try {
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(parsed);
  } catch {
    return parsed.toLocaleString();
  }
}

function getStatusBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case "new":
      return "border-emerald-400/25 bg-emerald-400/10 text-emerald-300";
    case "contacted":
      return "border-cyan-400/25 bg-cyan-400/10 text-cyan-300";
    case "qualified":
      return "border-indigo-400/25 bg-indigo-400/10 text-indigo-300";
    case "proposal sent":
      return "border-sky-400/25 bg-sky-400/10 text-sky-300";
    case "won":
      return "border-emerald-400/40 bg-emerald-500/15 text-emerald-200";
    case "lost":
      return "border-red-400/25 bg-red-500/10 text-red-300";
    default:
      return "border-white/15 bg-white/[0.06] text-gray-300";
  }
}

function MotionCard({
  children,
  delayClass = "",
  accentColor = "cyan",
  disableLift = false,
}: CardSpotlightProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number | null>(null);
  const latestCoordsRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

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

  const glowMap = {
    cyan: "rgba(34, 211, 238, 0.14)",
    indigo: "rgba(129, 140, 248, 0.14)",
    emerald: "rgba(52, 211, 153, 0.14)",
  };

  const borderHoverMap = {
    cyan: "hover:border-cyan-400/40",
    indigo: "hover:border-indigo-400/40",
    emerald: "hover:border-emerald-400/40",
  };

  const liftClass = disableLift
    ? ""
    : "hover:-translate-y-1.5 motion-reduce:hover:translate-y-0";

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`admin-fade-up group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B1220]/70 p-6 backdrop-blur-md transition-[transform,border-color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${liftClass} hover:bg-[#0E172A]/80 hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)] motion-reduce:transition-none ${borderHoverMap[accentColor]} ${delayClass}`}
    >
      {/* Interactive Cursor Spotlight */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100 motion-reduce:hidden"
        style={{
          background: `radial-gradient(380px circle at var(--spotlight-x, 0px) var(--spotlight-y, 0px), ${glowMap[accentColor]}, transparent 65%)`,
        }}
      />

      {/* Top Glass Highlight Line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
      />

      <div className="relative z-10 flex h-full flex-col justify-between">
        {children}
      </div>
    </div>
  );
}

const LeadManagementSection = memo(function LeadManagementSection() {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [totalLeads, setTotalLeads] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const [isLoadingLeads, setIsLoadingLeads] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasLoadedLeads, setHasLoadedLeads] = useState(false);
  const [leadsError, setLeadsError] = useState("");
  const [loadMoreError, setLoadMoreError] = useState("");
  const [expandedMessages, setExpandedMessages] = useState<
    Record<string, boolean>
  >({});

  // Search & Status Filter State (client-side only)
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Per-lead Status Management State
  const [draftStatuses, setDraftStatuses] = useState<Record<string, string>>(
    {},
  );
  const [updatingLeadKeys, setUpdatingLeadKeys] = useState<
    Record<string, boolean>
  >({});
  const [statusFeedback, setStatusFeedback] = useState<
    Record<string, LeadFeedback>
  >({});

  const activeControllerRef = useRef<AbortController | null>(null);
  const loadMoreControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef(false);
  const isLoadingMoreRef = useRef(false);
  const patchControllersRef = useRef<Map<string, AbortController>>(new Map());

  const loadLeads = useCallback(async () => {
    if (isFetchingRef.current || isLoadingMoreRef.current) return;

    const controller = new AbortController();
    activeControllerRef.current = controller;
    isFetchingRef.current = true;
    setIsLoadingLeads(true);
    setLeadsError("");
    setLoadMoreError("");

    try {
      const params = new URLSearchParams({
        page: "1",
        pageSize: String(DEFAULT_PAGE_SIZE),
      });

      const response = await fetch(`/api/admin/leads?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }

      let parsed: LeadsApiResponse | null = null;
      try {
        parsed = (await response.json()) as LeadsApiResponse;
      } catch {
        throw new Error("Received an invalid response from the server.");
      }

      if (controller.signal.aborted) return;

      if (!isValidLeadsApiResponse(response.ok, parsed)) {
        throw new Error(
          typeof parsed?.message === "string" && parsed.message
            ? parsed.message
            : "Unable to load leads. Please try again.",
        );
      }

      const normalizedLeads = parsed.leads
        .map(normalizeClientLead)
        .filter((lead): lead is LeadRecord => lead !== null);

      setLeads(mergeUniqueLeads([], normalizedLeads));
      setCurrentPage(parsed.page);
      setPageSize(parsed.pageSize);
      setTotalLeads(parsed.totalLeads);
      setHasMore(parsed.hasMore);
      setHasLoadedLeads(true);

      // Clear stale draft statuses / feedback for leads not currently updating
      setDraftStatuses((prev) => {
        const next: Record<string, string> = {};
        for (const key of Object.keys(prev)) {
          if (patchControllersRef.current.has(key)) {
            next[key] = prev[key];
          }
        }
        return next;
      });
      setStatusFeedback((prev) => {
        const next: Record<string, LeadFeedback> = {};
        for (const key of Object.keys(prev)) {
          if (patchControllersRef.current.has(key)) {
            next[key] = prev[key];
          }
        }
        return next;
      });
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        return;
      }

      setLeadsError(
        error instanceof Error
          ? error.message
          : "Unable to load leads. Please try again.",
      );
    } finally {
      if (activeControllerRef.current === controller) {
        activeControllerRef.current = null;
        isFetchingRef.current = false;
        if (!controller.signal.aborted) {
          setIsLoadingLeads(false);
        }
      }
    }
  }, [router]);

  const loadMoreLeads = useCallback(async () => {
    if (isFetchingRef.current || isLoadingMoreRef.current || !hasMore) {
      return;
    }

    const nextPage = currentPage + 1;
    const requestedPageSize = pageSize || DEFAULT_PAGE_SIZE;
    const controller = new AbortController();
    loadMoreControllerRef.current = controller;
    isLoadingMoreRef.current = true;
    setIsLoadingMore(true);
    setLoadMoreError("");

    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        pageSize: String(requestedPageSize),
      });

      const response = await fetch(`/api/admin/leads?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }

      let parsed: LeadsApiResponse | null = null;
      try {
        parsed = (await response.json()) as LeadsApiResponse;
      } catch {
        throw new Error("Received an invalid response from the server.");
      }

      if (controller.signal.aborted) return;

      if (!isValidLeadsApiResponse(response.ok, parsed)) {
        throw new Error(
          typeof parsed?.message === "string" && parsed.message
            ? parsed.message
            : "Unable to load more leads. Please try again.",
        );
      }

      const normalizedLeads = parsed.leads
        .map(normalizeClientLead)
        .filter((lead): lead is LeadRecord => lead !== null);

      setLeads((prevLeads) => mergeUniqueLeads(prevLeads, normalizedLeads));
      setCurrentPage(parsed.page);
      setPageSize(parsed.pageSize);
      setTotalLeads(parsed.totalLeads);
      setHasMore(parsed.hasMore);
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        return;
      }

      setLoadMoreError(
        error instanceof Error
          ? error.message
          : "Unable to load more leads. Please try again.",
      );
    } finally {
      if (loadMoreControllerRef.current === controller) {
        loadMoreControllerRef.current = null;
        isLoadingMoreRef.current = false;
        if (!controller.signal.aborted) {
          setIsLoadingMore(false);
        }
      }
    }
  }, [currentPage, hasMore, pageSize, router]);

  useEffect(() => {
    let isActive = true;

    Promise.resolve().then(() => {
      if (isActive) {
        void loadLeads();
      }
    });

    const patchControllers = patchControllersRef.current;

    return () => {
      isActive = false;

      if (activeControllerRef.current) {
        activeControllerRef.current.abort();
        activeControllerRef.current = null;
      }
      isFetchingRef.current = false;

      if (loadMoreControllerRef.current) {
        loadMoreControllerRef.current.abort();
        loadMoreControllerRef.current = null;
      }
      isLoadingMoreRef.current = false;

      patchControllers.forEach((controller) => controller.abort());
      patchControllers.clear();
    };
  }, [loadLeads]);

  // Preserve stable keys across filtering/searching using leadId
  const indexedLeads = useMemo<IndexedLead[]>(() => {
    const seenIds = new Map<string, number>();

    return leads.map((lead, index) => {
      if (lead.leadId) {
        const count = (seenIds.get(lead.leadId) ?? 0) + 1;
        seenIds.set(lead.leadId, count);
        const key = count === 1 ? lead.leadId : `${lead.leadId}::${count}`;
        return { key, lead };
      }

      return {
        key: `${lead.createdAt || "no-date"}-${lead.email || "no-email"}-${index}`,
        lead,
      };
    });
  }, [leads]);

  // Dynamically derive unique status options from loaded leads
  const statusOptions = useMemo(() => {
    const uniqueStatuses = new Map<string, string>();

    for (const { lead } of indexedLeads) {
      const displayStatus = lead.status || "New";
      const normalizedKey = displayStatus.toLowerCase();

      if (!uniqueStatuses.has(normalizedKey)) {
        uniqueStatuses.set(normalizedKey, displayStatus);
      }
    }

    return Array.from(uniqueStatuses.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [indexedLeads]);

  // Keep selectedStatus synchronized if loaded data changes after refresh or status update
  const effectiveStatus = useMemo(() => {
    if (selectedStatus === "all") return "all";

    const exists = statusOptions.some(
      (option) => option.value === selectedStatus,
    );
    return exists ? selectedStatus : "all";
  }, [selectedStatus, statusOptions]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasActiveFilters =
    normalizedQuery.length > 0 || effectiveStatus !== "all";

  const filteredLeads = useMemo(() => {
    if (!hasActiveFilters) {
      return indexedLeads;
    }

    return indexedLeads.filter(({ lead }) => {
      const leadStatus = (lead.status || "New").toLowerCase();

      if (effectiveStatus !== "all" && leadStatus !== effectiveStatus) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const searchableText = [
        lead.name,
        lead.email,
        lead.business,
        lead.service,
        lead.message,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [indexedLeads, hasActiveFilters, effectiveStatus, normalizedQuery]);

  const toggleMessage = (leadKey: string) => {
    setExpandedMessages((prev) => ({
      ...prev,
      [leadKey]: !prev[leadKey],
    }));
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedStatus("all");
  };

  const handleDraftStatusChange = (leadKey: string, nextStatus: string) => {
    setDraftStatuses((prev) => ({
      ...prev,
      [leadKey]: nextStatus,
    }));

    setStatusFeedback((prev) => {
      if (!prev[leadKey]) return prev;
      const next = { ...prev };
      delete next[leadKey];
      return next;
    });
  };

  const handleStatusUpdate = async (leadKey: string, lead: LeadRecord) => {
    const leadId = lead.leadId.trim();
    const savedStatus = lead.status || "New";
    const targetStatus = (draftStatuses[leadKey] ?? savedStatus).trim();

    if (
      !leadId ||
      targetStatus === savedStatus ||
      !isAllowedLeadStatus(targetStatus)
    ) {
      return;
    }

    // Prevent duplicate concurrent PATCH requests for the same lead
    if (patchControllersRef.current.has(leadKey)) {
      return;
    }

    const controller = new AbortController();
    patchControllersRef.current.set(leadKey, controller);

    setUpdatingLeadKeys((prev) => ({
      ...prev,
      [leadKey]: true,
    }));

    setStatusFeedback((prev) => {
      if (!prev[leadKey]) return prev;
      const next = { ...prev };
      delete next[leadKey];
      return next;
    });

    try {
      const response = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          leadId,
          status: targetStatus,
        }),
        cache: "no-store",
        signal: controller.signal,
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        router.refresh();
        return;
      }

      let parsed: UpdateStatusApiResponse | null = null;
      try {
        parsed = (await response.json()) as UpdateStatusApiResponse;
      } catch {
        parsed = null;
      }

      if (controller.signal.aborted) return;

      if (!response.ok || !parsed?.success) {
        let errorMessage = "Unable to update lead status. Please try again.";

        if (response.status === 404) {
          errorMessage =
            "Lead not found in Google Sheets. Please refresh and try again.";
        } else if (response.status === 409) {
          errorMessage =
            "Duplicate Lead ID warning: status update was aborted to protect data.";
        } else if (response.status === 400) {
          errorMessage =
            typeof parsed?.message === "string" && parsed.message
              ? parsed.message
              : "Invalid Lead ID or status value.";
        } else if (response.status === 502 || response.status === 504) {
          errorMessage =
            response.status === 504
              ? "Upstream request timed out while updating Google Sheets. Please retry."
              : "Upstream communication error with Google Sheets. Please retry.";
        } else if (typeof parsed?.message === "string" && parsed.message) {
          errorMessage = parsed.message;
        }

        setStatusFeedback((prev) => ({
          ...prev,
          [leadKey]: {
            type: "error",
            message: errorMessage,
          },
        }));
        return;
      }

      const returnedLeadId =
        typeof parsed.leadId === "string" ? parsed.leadId.trim() : "";
      const returnedStatus =
        typeof parsed.status === "string" ? parsed.status.trim() : "";

      if (
        !returnedLeadId ||
        returnedLeadId !== leadId ||
        !isAllowedLeadStatus(returnedStatus)
      ) {
        setStatusFeedback((prev) => ({
          ...prev,
          [leadKey]: {
            type: "error",
            message: "Unexpected response from server. Please retry.",
          },
        }));
        return;
      }

      // Update only the matching lead's status in local state
      setLeads((prevLeads) =>
        prevLeads.map((item) =>
          item.leadId === returnedLeadId
            ? { ...item, status: returnedStatus }
            : item,
        ),
      );

      setDraftStatuses((prev) => {
        if (!(leadKey in prev)) return prev;
        const next = { ...prev };
        delete next[leadKey];
        return next;
      });

      setStatusFeedback((prev) => ({
        ...prev,
        [leadKey]: {
          type: "success",
          message: `Status updated to "${returnedStatus}".`,
        },
      }));
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        return;
      }

      setStatusFeedback((prev) => ({
        ...prev,
        [leadKey]: {
          type: "error",
          message: "Network error while updating status. Please retry.",
        },
      }));
    } finally {
      if (patchControllersRef.current.get(leadKey) === controller) {
        patchControllersRef.current.delete(leadKey);
        if (!controller.signal.aborted) {
          setUpdatingLeadKeys((prev) => {
            if (!prev[leadKey]) return prev;
            const next = { ...prev };
            delete next[leadKey];
            return next;
          });
        }
      }
    }
  };

  return (
    <section aria-label="Lead Management">
      <MotionCard delayClass="admin-delay-200" accentColor="cyan" disableLift>
        {/* Top Header */}
        <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-400 transition-[transform,border-color] duration-300 group-hover:scale-105 group-hover:border-cyan-400/40 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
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
                  d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"
                />
                <circle cx="9" cy="7" r="4" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
                />
              </svg>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-semibold tracking-tight text-white">
                  Lead Management
                </h2>
                <span className="inline-flex items-center rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-0.5 text-xs font-medium text-cyan-300">
                  {hasLoadedLeads
                    ? totalLeads > 0
                      ? `${leads.length} of ${totalLeads}`
                      : "Latest 0"
                    : isLoadingLeads
                      ? "Loading..."
                      : "Latest 0"}
                </span>
                {hasLoadedLeads && hasActiveFilters && (
                  <span className="inline-flex items-center rounded-full border border-indigo-400/25 bg-indigo-400/10 px-2.5 py-0.5 text-xs font-medium text-indigo-200">
                    Matching: {filteredLeads.length}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-gray-400">
                Manage and review incoming customer leads.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            {/* Mini Bar Graphic */}
            <svg
              aria-hidden="true"
              className="hidden h-8 w-12 text-cyan-400/80 sm:block"
              viewBox="0 0 56 32"
              fill="currentColor"
            >
              <rect
                className="origin-bottom transition-transform duration-300 ease-out group-hover:scale-y-110 motion-reduce:transition-none motion-reduce:group-hover:scale-y-100"
                x="4"
                y="16"
                width="7"
                height="14"
                rx="2"
                fillOpacity="0.45"
              />
              <rect
                className="origin-bottom transition-transform delay-75 duration-300 ease-out group-hover:scale-y-110 motion-reduce:transition-none motion-reduce:group-hover:scale-y-100"
                x="16"
                y="10"
                width="7"
                height="20"
                rx="2"
                fillOpacity="0.65"
              />
              <rect
                className="origin-bottom transition-transform delay-100 duration-300 ease-out group-hover:scale-y-110 motion-reduce:transition-none motion-reduce:group-hover:scale-y-100"
                x="28"
                y="13"
                width="7"
                height="17"
                rx="2"
                fillOpacity="0.8"
              />
              <rect
                className="origin-bottom transition-transform delay-150 duration-300 ease-out group-hover:scale-y-110 motion-reduce:transition-none motion-reduce:group-hover:scale-y-100"
                x="40"
                y="4"
                width="7"
                height="26"
                rx="2"
              />
            </svg>

            <button
              type="button"
              onClick={() => void loadLeads()}
              disabled={isLoadingLeads || isLoadingMore}
              aria-busy={isLoadingLeads}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-2 text-xs font-medium text-cyan-200 transition-[background-color,border-color,color,transform] duration-200 hover:border-cyan-400/45 hover:bg-cyan-400/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <svg
                aria-hidden="true"
                className={`h-3.5 w-3.5 text-cyan-300 ${
                  isLoadingLeads
                    ? "animate-spin motion-reduce:animate-none"
                    : ""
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
              <span>{isLoadingLeads ? "Refreshing..." : "Refresh"}</span>
            </button>
          </div>
        </div>

        {/* Search & Status Filter Controls */}
        {leads.length > 0 && (
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              {/* Search Input */}
              <div className="relative flex-1">
                <label htmlFor="lead-search" className="sr-only">
                  Search leads by name, email, business, service, or message
                </label>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-500"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20 20l-3.5-3.5"
                    />
                  </svg>
                </span>

                <input
                  id="lead-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, business, service, or message..."
                  className="w-full rounded-xl border border-white/10 bg-[#070B14]/75 py-2.5 pl-10 pr-10 text-sm text-white placeholder-gray-500 outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:border-cyan-400/60 focus:bg-[#070B14] focus:ring-2 focus:ring-cyan-400/20 motion-reduce:transition-none"
                />

                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 transition-colors hover:text-white focus-visible:rounded-r-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 motion-reduce:transition-none"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M18 6L6 18M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </div>

              {/* Dynamic Status Select */}
              <div className="relative sm:w-52">
                <label htmlFor="lead-status-filter" className="sr-only">
                  Filter leads by status
                </label>
                <select
                  id="lead-status-filter"
                  value={effectiveStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-white/10 bg-[#070B14]/75 py-2.5 pl-3.5 pr-9 text-sm text-white outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:border-cyan-400/60 focus:bg-[#070B14] focus:ring-2 focus:ring-cyan-400/20 motion-reduce:transition-none"
                >
                  <option value="all" className="bg-[#0B1220] text-white">
                    All Statuses
                  </option>
                  {statusOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-[#0B1220] text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 9l6 6 6-6"
                    />
                  </svg>
                </span>
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-gray-300 transition-[background-color,border-color,color] duration-200 hover:border-cyan-400/35 hover:bg-cyan-400/10 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] motion-reduce:transition-none"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Error Banner */}
        {leadsError && (
          <div
            role="alert"
            className="mt-5 flex flex-col gap-3 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-200 sm:flex-row sm:items-center sm:justify-between"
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
              <span>{leadsError}</span>
            </div>

            <button
              type="button"
              onClick={() => void loadLeads()}
              disabled={isLoadingLeads || isLoadingMore}
              className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-100 transition-colors duration-200 hover:border-red-400/50 hover:bg-red-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
            >
              Retry
            </button>
          </div>
        )}

        {/* Content States: Loading / Empty / No Matching / Leads List */}
        <div className="mt-5">
          {isLoadingLeads && !hasLoadedLeads && !leadsError ? (
            <div role="status" aria-live="polite" className="space-y-3">
              <p className="text-xs font-medium text-cyan-300/90">
                Loading latest leads from Google Sheets...
              </p>
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  aria-hidden="true"
                  className="animate-pulse rounded-xl border border-white/10 bg-[#070B14]/55 p-4 motion-reduce:animate-none"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="h-4 w-36 rounded bg-white/10" />
                    <div className="h-5 w-24 rounded-full bg-white/10" />
                  </div>
                  <div className="mt-3 h-3 w-52 rounded bg-white/[0.07]" />
                  <div className="mt-3 h-3 w-full max-w-xl rounded bg-white/[0.06]" />
                </div>
              ))}
            </div>
          ) : !isLoadingLeads && !leadsError && leads.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#070B14]/45 px-6 py-10 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-gray-400">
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
                    d="M4 6h16v12H4z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 13h4l2 2h4l2-2h4"
                  />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-white">No leads yet</h3>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-gray-400">
                Incoming customer leads submitted through your contact form will
                appear here automatically.
              </p>
            </div>
          ) : leads.length > 0 && filteredLeads.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#070B14]/45 px-6 py-10 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20 20l-3.5-3.5"
                  />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-white">
                No matching leads found
              </h3>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-gray-400">
                No loaded leads match your current search or status filter.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-xs font-medium text-cyan-200 transition-[background-color,border-color,color] duration-200 hover:border-cyan-400/50 hover:bg-cyan-400/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] motion-reduce:transition-none"
              >
                Clear Filters
              </button>
            </div>
          ) : filteredLeads.length > 0 ? (
            <section
              aria-label="Latest customer leads"
              className="max-h-[540px] space-y-3 overflow-y-auto pr-1"
            >
              {filteredLeads.map(({ key: leadKey, lead }) => {
                const displayName = lead.name || "Unnamed Lead";
                const displayBusiness = lead.business || "Not provided";
                const displayService = lead.service || "General Inquiry";
                const savedStatus = lead.status || "New";
                const displayMessage =
                  lead.message || "No project message provided.";
                const isLongMessage =
                  displayMessage.length > 130 || displayMessage.includes("\n");
                const isExpanded = Boolean(expandedMessages[leadKey]);

                const hasLeadId = Boolean(lead.leadId);
                const selectedDraftStatus =
                  draftStatuses[leadKey] ?? savedStatus;
                const isUpdating = Boolean(updatingLeadKeys[leadKey]);
                const isDirty = selectedDraftStatus !== savedStatus;
                const isTargetValid = isAllowedLeadStatus(selectedDraftStatus);
                const canSubmitStatus =
                  hasLeadId && !isUpdating && isDirty && isTargetValid;
                const feedback = statusFeedback[leadKey];
                const selectId = `lead-status-${leadKey}`;

                return (
                  <article
                    key={leadKey}
                    className="rounded-xl border border-white/10 bg-[#070B14]/60 p-4 transition-colors duration-200 hover:border-cyan-400/25 hover:bg-[#070B14]/80 motion-reduce:transition-none"
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <h3 className="text-sm font-semibold text-white">
                            {displayName}
                          </h3>
                          <span
                            aria-hidden="true"
                            className="hidden text-gray-600 sm:inline"
                          >
                            •
                          </span>
                          <span className="text-xs text-gray-400">
                            {displayBusiness}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          {lead.email ? (
                            <a
                              href={`mailto:${lead.email}`}
                              className="break-all text-cyan-300/90 transition-colors hover:text-cyan-200 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80"
                            >
                              {lead.email}
                            </a>
                          ) : (
                            <span className="text-gray-500">
                              No email provided
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
                        <span className="inline-flex items-center rounded-lg border border-indigo-400/25 bg-indigo-400/10 px-2.5 py-1 text-xs font-medium text-indigo-200">
                          {displayService}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${getStatusBadgeClass(
                            savedStatus,
                          )}`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-current"
                          />
                          {savedStatus}
                        </span>

                        <time
                          dateTime={lead.createdAt || undefined}
                          className="text-xs text-gray-400"
                        >
                          {formatLeadDate(lead.createdAt)}
                        </time>
                      </div>
                    </div>

                    <div className="mt-3 border-t border-white/5 pt-3">
                      <p
                        className={`text-sm leading-relaxed text-gray-300 ${
                          isExpanded
                            ? "whitespace-pre-wrap break-words"
                            : "line-clamp-2 break-words"
                        }`}
                      >
                        {displayMessage}
                      </p>

                      {isLongMessage && (
                        <button
                          type="button"
                          onClick={() => toggleMessage(leadKey)}
                          aria-expanded={isExpanded}
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 motion-reduce:transition-none"
                        >
                          <span>
                            {isExpanded ? "Show less" : "Show full message"}
                          </span>
                          <span aria-hidden="true">
                            {isExpanded ? "↑" : "↓"}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Per-Lead Status Management Control */}
                    <div className="mt-3 flex flex-col gap-2.5 border-t border-white/5 pt-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <label
                          htmlFor={selectId}
                          className="text-xs font-medium text-gray-400"
                        >
                          Update Status
                        </label>

                        <div className="relative">
                          <select
                            id={selectId}
                            aria-label={`Select status for ${displayName}`}
                            value={selectedDraftStatus}
                            onChange={(e) =>
                              handleDraftStatusChange(leadKey, e.target.value)
                            }
                            disabled={!hasLeadId || isUpdating}
                            className="appearance-none rounded-lg border border-white/10 bg-[#0B1220]/90 py-1.5 pl-3 pr-8 text-xs font-medium text-white outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
                          >
                            {!isAllowedLeadStatus(savedStatus) && (
                              <option
                                value={savedStatus}
                                disabled
                                className="bg-[#0B1220] text-gray-400"
                              >
                                {savedStatus}
                              </option>
                            )}
                            {ALLOWED_LEAD_STATUSES.map((statusOption) => (
                              <option
                                key={statusOption}
                                value={statusOption}
                                className="bg-[#0B1220] text-white"
                              >
                                {statusOption}
                              </option>
                            ))}
                          </select>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-gray-400"
                          >
                            <svg
                              className="h-3.5 w-3.5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 9l6 6 6-6"
                              />
                            </svg>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleStatusUpdate(leadKey, lead)}
                          disabled={!canSubmitStatus}
                          aria-busy={isUpdating}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-400/15 px-3 py-1.5 text-xs font-medium text-cyan-200 transition-[background-color,border-color,color,transform] duration-200 hover:border-cyan-400/50 hover:bg-cyan-400/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] active:scale-[0.98] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/[0.04] disabled:text-gray-500 motion-reduce:transition-none motion-reduce:active:scale-100"
                        >
                          {isUpdating && (
                            <svg
                              aria-hidden="true"
                              className="h-3 w-3 animate-spin text-cyan-300 motion-reduce:animate-none"
                              viewBox="0 0 24 24"
                              fill="none"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="9"
                                stroke="currentColor"
                                strokeWidth="2.5"
                              />
                              <path
                                className="opacity-90"
                                fill="currentColor"
                                d="M12 3a9 9 0 019 9h-2.5A6.5 6.5 0 0012 5.5V3z"
                              />
                            </svg>
                          )}
                          <span>
                            {isUpdating ? "Updating..." : "Update Status"}
                          </span>
                        </button>

                        {!hasLeadId && (
                          <span className="text-xs text-amber-300/80">
                            Lead ID unavailable — refresh to sync IDs.
                          </span>
                        )}
                      </div>

                      {feedback && (
                        <p
                          role={feedback.type === "error" ? "alert" : "status"}
                          className={`text-xs font-medium ${
                            feedback.type === "error"
                              ? "text-red-300"
                              : "text-emerald-300"
                          }`}
                        >
                          {feedback.message}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
          ) : null}

          {/* Pagination Error & Load More Controls */}
          {hasLoadedLeads && (loadMoreError || hasMore) && (
            <div className="mt-4 space-y-3">
              {loadMoreError && (
                <div
                  role="alert"
                  className="flex flex-col gap-3 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-200 sm:flex-row sm:items-center sm:justify-between"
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
                    <span>{loadMoreError}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => void loadMoreLeads()}
                    disabled={isLoadingMore || isLoadingLeads || !hasMore}
                    className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-100 transition-colors duration-200 hover:border-red-400/50 hover:bg-red-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                  >
                    Retry
                  </button>
                </div>
              )}

              {hasMore && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => void loadMoreLeads()}
                    disabled={isLoadingMore || isLoadingLeads}
                    aria-busy={isLoadingMore}
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 text-xs font-medium text-cyan-200 transition-[background-color,border-color,color,transform] duration-200 hover:border-cyan-400/45 hover:bg-cyan-400/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100"
                  >
                    {isLoadingMore && (
                      <svg
                        aria-hidden="true"
                        className="h-3.5 w-3.5 animate-spin text-cyan-300 motion-reduce:animate-none"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="9"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        />
                        <path
                          className="opacity-90"
                          fill="currentColor"
                          d="M12 3a9 9 0 019 9h-2.5A6.5 6.5 0 0012 5.5V3z"
                        />
                      </svg>
                    )}
                    <span>
                      {isLoadingMore ? "Loading more leads..." : "Load More"}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Status Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-4 text-xs">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-2 font-medium text-cyan-400">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-cyan-400"
              />
              {isLoadingLeads
                ? "Loading latest leads..."
                : hasLoadedLeads
                  ? `Loaded: ${leads.length} of ${totalLeads} ${totalLeads === 1 ? "record" : "records"} (newest first)`
                  : `Loaded: ${leads.length} latest ${leads.length === 1 ? "record" : "records"} (newest first)`}
            </span>
            {!isLoadingLeads && hasLoadedLeads && hasActiveFilters && (
              <span className="font-medium text-indigo-200">
                • Showing {filteredLeads.length} matching{" "}
                {filteredLeads.length === 1 ? "result" : "results"}
              </span>
            )}
          </div>
          <span className="text-gray-500">Google Sheets CRM</span>
        </div>
      </MotionCard>
    </section>
  );
});

export default function AdminDashboardView() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Logout failed.");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Unable to logout. Please try again.",
      );
      setIsLoggingOut(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#070B14] px-4 py-12 text-white selection:bg-cyan-500/30 selection:text-cyan-200 sm:px-6 sm:py-16">
      {/* Ambient Background Glows (Radial Gradients instead of large CSS blur filters) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -left-40 -top-40 h-[560px] w-[560px]"
          style={{
            background:
              "radial-gradient(circle, rgba(6, 182, 212, 0.14) 0%, rgba(6, 182, 212, 0.04) 40%, transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-44 -right-40 h-[600px] w-[600px]"
          style={{
            background:
              "radial-gradient(circle, rgba(79, 70, 229, 0.14) 0%, rgba(79, 70, 229, 0.04) 40%, transparent 70%)",
          }}
        />
        <div
          className="absolute left-1/2 top-0 h-[360px] w-[720px] -translate-x-1/2"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(34, 211, 238, 0.07) 0%, transparent 70%)",
          }}
        />

        {/* Subtle Cyber Grid Graphic */}
        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse 80% 65% at 50% 25%, black 35%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 80% 65% at 50% 25%, black 35%, transparent 100%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Header Section */}
        <header className="admin-fade-up admin-delay-100 relative mb-10 border-b border-white/10 pb-8 sm:mb-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1">
                <span aria-hidden="true" className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
                </span>
                <p className="text-xs font-semibold tracking-[0.25em] text-cyan-300">
                  AI GROWTH AGENCY
                </p>
              </div>

              <h1 className="bg-gradient-to-r from-white via-white to-cyan-200/80 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
                Admin Dashboard
              </h1>

              <p className="mt-3 text-sm text-gray-400">
                Welcome to your secure administration area.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Security Status Graphic Pill */}
              <div className="inline-flex w-fit items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 backdrop-blur-sm">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 text-emerald-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.5 12l1.75 1.75L15 10"
                  />
                </svg>
                <span className="text-xs font-medium text-gray-300">
                  Protected Session
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                aria-busy={isLoggingOut}
                className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl border border-red-400/20 bg-red-500/[0.08] px-4 py-2.5 text-sm font-medium text-red-200 backdrop-blur-sm transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-red-400/45 hover:bg-red-500/[0.14] hover:text-white hover:shadow-[0_8px_24px_-6px_rgba(248,113,113,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] active:translate-y-0 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
              >
                {/* Top Subtle Glass Highlight */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-300/35 to-transparent opacity-60 transition-opacity duration-200 group-hover:opacity-100 motion-reduce:transition-none"
                />

                {/* Hover Shimmer Sweep */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-red-300/10 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full group-disabled:hidden motion-reduce:hidden"
                />

                {/* Icon: Loading Spinner or Animated Logout Icon */}
                {isLoggingOut ? (
                  <svg
                    aria-hidden="true"
                    className="relative z-10 h-4 w-4 animate-spin text-red-300 motion-reduce:animate-none"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      className="opacity-90"
                      fill="currentColor"
                      d="M12 3a9 9 0 019 9h-2.5A6.5 6.5 0 0012 5.5V3z"
                    />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    className="relative z-10 h-4 w-4 text-red-300 transition-colors duration-200 group-hover:text-red-200 motion-reduce:transition-none"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    {/* Door Frame */}
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3h6a2 2 0 012 2v14a2 2 0 01-2 2h-6"
                    />
                    {/* Arrow slides slightly right on hover */}
                    <path
                      className="transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10 17l5-5-5-5M15 12H3"
                    />
                  </svg>
                )}

                <span className="relative z-10 tracking-wide">
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </span>
              </button>
            </div>
          </div>

          {/* Accent Line on Bottom Border */}
          <div
            aria-hidden="true"
            className="absolute -bottom-px left-0 h-px w-40 bg-gradient-to-r from-cyan-400 via-indigo-400 to-transparent"
          />
          {logoutError && (
            <p role="alert" className="mt-4 text-sm text-red-400">
              {logoutError}
            </p>
          )}
        </header>

        <div className="space-y-6">
          {/* Live Data-Driven Lead Management Section */}
          <LeadManagementSection />

          {/* Secondary Dashboard Modules Grid */}
          <section
            aria-label="Additional administration modules"
            className="grid gap-6 sm:grid-cols-2"
          >
            {/* Card 2: Website Analytics */}
            <WebsiteAnalyticsSection />

            {/* Card 3: System Settings */}
            <SystemSettingsSection />
          </section>
        </div>
      </div>
    </main>
  );
}
