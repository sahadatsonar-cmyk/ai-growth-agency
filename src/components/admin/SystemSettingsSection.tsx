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
import type {
  AnalyticsDateRangePreset,
  DefaultLeadStatus,
  SettingKey,
  SettingsGetSuccessResponse,
  SettingsUpdateSuccessResponse,
  SettingsUpdatedAt,
  SystemSettings,
  SystemSettingsUpdate,
} from "@/lib/settings/types";
import {
  ALLOWED_ANALYTICS_DATE_RANGES,
  ALLOWED_LEAD_STATUSES,
  ALLOWED_SETTING_KEYS,
  isPlainObject,
  validateSettingField,
  validateSettingsUpdatedAt,
  validateSystemSettings,
  validateUpdatedKeys,
} from "@/lib/settings/validation";

const ANALYTICS_RANGE_LABELS: Record<AnalyticsDateRangePreset, string> = {
  last7days: "Last 7 Days",
  last30days: "Last 30 Days",
  last90days: "Last 90 Days",
};

const COMMON_IANA_TIMEZONES = [
  "UTC",
  "Asia/Dhaka",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Dubai",
  "Asia/Tokyo",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "Australia/Sydney",
] as const;

type FieldErrors = Partial<Record<SettingKey, string>>;

interface SaveFeedback {
  type: "success" | "error";
  message: string;
}

function parseGetSettingsResponse(
  value: unknown,
): SettingsGetSuccessResponse | null {
  if (!isPlainObject(value) || value.success !== true) {
    return null;
  }

  const settings = validateSystemSettings(value.settings);
  const updatedAt = validateSettingsUpdatedAt(value.updatedAt);

  if (!settings || !updatedAt) {
    return null;
  }

  return {
    success: true,
    settings,
    updatedAt,
  };
}

function parseUpdateSettingsResponse(
  value: unknown,
): SettingsUpdateSuccessResponse | null {
  if (!isPlainObject(value) || value.success !== true) {
    return null;
  }

  if (typeof value.message !== "string") {
    return null;
  }

  const updatedKeys = validateUpdatedKeys(value.updatedKeys);
  const settings = validateSystemSettings(value.settings);
  const updatedAt = validateSettingsUpdatedAt(value.updatedAt);

  if (!updatedKeys || !settings || !updatedAt) {
    return null;
  }

  return {
    success: true,
    message: value.message,
    updatedKeys,
    settings,
    updatedAt,
  };
}

function extractApiError(value: unknown): string | null {
  if (!isPlainObject(value) || value.success !== false) {
    return null;
  }

  if (typeof value.error === "string" && value.error.trim().length > 0) {
    return value.error.trim();
  }

  return null;
}

function formatUpdatedAt(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Not updated yet";
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return trimmed;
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

function normalizeComparableValue<K extends SettingKey>(
  key: K,
  value: SystemSettings[K],
): SystemSettings[K] {
  if (typeof value === "string") {
    return value.trim() as SystemSettings[K];
  }
  return value;
}

function getChangedSettingKeys(
  saved: SystemSettings | null,
  draft: SystemSettings | null,
): SettingKey[] {
  if (!saved || !draft) {
    return [];
  }

  const changed: SettingKey[] = [];

  for (const key of ALLOWED_SETTING_KEYS) {
    const normalizedDraft = normalizeComparableValue(key, draft[key]);
    const normalizedSaved = normalizeComparableValue(key, saved[key]);

    if (normalizedDraft !== normalizedSaved) {
      changed.push(key);
    }
  }

  return changed;
}

function assignSettingUpdate<K extends SettingKey>(
  target: SystemSettingsUpdate,
  key: K,
  value: SystemSettings[K],
): void {
  target[key] = value;
}

const SystemSettingsSection = memo(function SystemSettingsSection() {
  const router = useRouter();

  const [savedSettings, setSavedSettings] = useState<SystemSettings | null>(
    null,
  );
  const [draftSettings, setDraftSettings] = useState<SystemSettings | null>(
    null,
  );
  const [updatedAt, setUpdatedAt] = useState<SettingsUpdatedAt | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [saveFeedback, setSaveFeedback] = useState<SaveFeedback | null>(null);

  const getControllerRef = useRef<AbortController | null>(null);
  const patchControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef(false);
  const isSavingRef = useRef(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number | null>(null);
  const latestCoordsRef = useRef<{ x: number; y: number } | null>(null);

  const loadSettings = useCallback(async () => {
    if (isFetchingRef.current || isSavingRef.current) {
      return;
    }

    if (getControllerRef.current) {
      getControllerRef.current.abort();
    }

    const controller = new AbortController();
    getControllerRef.current = controller;
    isFetchingRef.current = true;

    setIsLoading(true);
    setLoadError("");

    try {
      const response = await fetch("/api/admin/settings", {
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
        const apiError = extractApiError(parsed);
        throw new Error(
          apiError || "Unable to load system settings. Please try again.",
        );
      }

      const validResponse = parseGetSettingsResponse(parsed);
      if (!validResponse) {
        throw new Error("Received an invalid settings response from server.");
      }

      setSavedSettings(validResponse.settings);
      setDraftSettings(validResponse.settings);
      setUpdatedAt(validResponse.updatedAt);
      setFieldErrors({});
      setSaveFeedback(null);
      setLoadError("");
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        return;
      }

      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to load system settings. Please try again.",
      );
    } finally {
      if (getControllerRef.current === controller) {
        getControllerRef.current = null;
        isFetchingRef.current = false;
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }
  }, [router]);

  useEffect(() => {
    void loadSettings();

    return () => {
      if (getControllerRef.current) {
        getControllerRef.current.abort();
        getControllerRef.current = null;
      }
      isFetchingRef.current = false;

      if (patchControllerRef.current) {
        patchControllerRef.current.abort();
        patchControllerRef.current = null;
      }
      isSavingRef.current = false;

      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [loadSettings]);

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

  const changedKeys = useMemo(
    () => getChangedSettingKeys(savedSettings, draftSettings),
    [savedSettings, draftSettings],
  );

  const hasUnsavedChanges = changedKeys.length > 0;

  const validateSingleField = useCallback(
    <K extends SettingKey>(key: K, value: SystemSettings[K]) => {
      const result = validateSettingField(key, value);
      setFieldErrors((prev) => {
        if (result.ok) {
          if (!(key in prev)) return prev;
          const next = { ...prev };
          delete next[key];
          return next;
        }

        if (prev[key] === result.error) return prev;
        return {
          ...prev,
          [key]: result.error,
        };
      });
      return result;
    },
    [],
  );

  const handleFieldChange = <K extends SettingKey>(
    key: K,
    value: SystemSettings[K],
  ) => {
    setDraftSettings((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [key]: value,
      };
    });

    if (saveFeedback) {
      setSaveFeedback(null);
    }

    if (fieldErrors[key]) {
      validateSingleField(key, value);
    }
  };

  const handleResetChanges = () => {
    if (!savedSettings || isSaving || isLoading) {
      return;
    }

    setDraftSettings(savedSettings);
    setFieldErrors({});
    setSaveFeedback(null);
  };

  const handleSaveSettings = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !savedSettings ||
      !draftSettings ||
      isLoading ||
      isSaving ||
      isFetchingRef.current ||
      isSavingRef.current
    ) {
      return;
    }

    const keysToUpdate = getChangedSettingKeys(savedSettings, draftSettings);
    if (keysToUpdate.length === 0) {
      return;
    }

    const nextErrors: FieldErrors = {};
    const updatePayload: SystemSettingsUpdate = {};

    for (const key of ALLOWED_SETTING_KEYS) {
      const validation = validateSettingField(key, draftSettings[key]);
      if (!validation.ok) {
        nextErrors[key] = validation.error;
      } else if (keysToUpdate.includes(key)) {
        assignSettingUpdate(updatePayload, key, validation.value);
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSaveFeedback({
        type: "error",
        message: "Please fix the highlighted field errors before saving.",
      });
      return;
    }

    if (Object.keys(updatePayload).length === 0) {
      return;
    }

    if (patchControllerRef.current) {
      patchControllerRef.current.abort();
    }

    const controller = new AbortController();
    patchControllerRef.current = controller;
    isSavingRef.current = true;

    setIsSaving(true);
    setFieldErrors({});
    setSaveFeedback(null);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatePayload),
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
        const apiError = extractApiError(parsed);
        setSaveFeedback({
          type: "error",
          message:
            apiError || "Unable to update system settings. Please try again.",
        });
        return;
      }

      const validResponse = parseUpdateSettingsResponse(parsed);
      if (!validResponse) {
        setSaveFeedback({
          type: "error",
          message: "Received an invalid response from server while saving.",
        });
        return;
      }

      setSavedSettings(validResponse.settings);
      setDraftSettings(validResponse.settings);
      setUpdatedAt(validResponse.updatedAt);
      setFieldErrors({});
      setSaveFeedback({
        type: "success",
        message:
          validResponse.message.trim() ||
          "System settings updated successfully.",
      });
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof Error && error.name === "AbortError")
      ) {
        return;
      }

      setSaveFeedback({
        type: "error",
        message:
          "Network error while saving settings. Your draft is preserved.",
      });
    } finally {
      if (patchControllerRef.current === controller) {
        patchControllerRef.current = null;
        isSavingRef.current = false;
        if (!controller.signal.aborted) {
          setIsSaving(false);
        }
      }
    }
  };

  const hasInitialData = Boolean(savedSettings && draftSettings);

  return (
    <section aria-label="System Settings" className="sm:col-span-2">
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="admin-fade-up admin-delay-400 group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B1220]/70 p-6 backdrop-blur-md transition-[border-color,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-emerald-400/40 hover:bg-[#0E172A]/80 hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)] motion-reduce:transition-none"
      >
        {/* Interactive Cursor Spotlight */}
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100 motion-reduce:hidden"
          style={{
            background:
              "radial-gradient(380px circle at var(--spotlight-x, 0px) var(--spotlight-y, 0px), rgba(52, 211, 153, 0.14), transparent 65%)",
          }}
        />

        {/* Top Glass Highlight Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
        />

        <div className="relative z-10 flex h-full flex-col justify-between">
          {/* Header */}
          <div className="flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400 transition-[transform,border-color] duration-300 group-hover:scale-105 group-hover:border-emerald-400/40 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                <svg
                  aria-hidden="true"
                  className="h-5 w-5 transition-transform duration-500 ease-out group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"
                  />
                </svg>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-semibold tracking-tight text-white">
                    System Settings
                  </h2>

                  {hasInitialData && hasUnsavedChanges && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-xs font-medium text-amber-200">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-amber-300"
                      />
                      Unsaved changes ({changedKeys.length})
                    </span>
                  )}

                  {hasInitialData && !hasUnsavedChanges && !isLoading && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                      />
                      Synced
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm leading-relaxed text-gray-400">
                  Manage your agency administration settings, lead
                  notifications, CRM defaults, and analytics preferences.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
              {/* Mini Control Nodes Graphic */}
              <svg
                aria-hidden="true"
                className="hidden h-8 w-16 text-emerald-400/70 sm:block"
                viewBox="0 0 64 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <line x1="6" y1="10" x2="58" y2="10" strokeOpacity="0.25" />
                <circle
                  cx="24"
                  cy="10"
                  r="3.5"
                  fill="#070B14"
                  className="transition-transform duration-300 ease-out group-hover:translate-x-4 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                />
                <line x1="6" y1="22" x2="58" y2="22" strokeOpacity="0.25" />
                <circle
                  cx="44"
                  cy="22"
                  r="3.5"
                  fill="#070B14"
                  className="transition-transform duration-300 ease-out group-hover:-translate-x-4 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                />
              </svg>

              <button
                type="button"
                onClick={() => void loadSettings()}
                disabled={isLoading || isSaving}
                aria-busy={isLoading}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-2 text-xs font-medium text-emerald-200 transition-[background-color,border-color,color,transform] duration-200 hover:border-emerald-400/45 hover:bg-emerald-400/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                <svg
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 text-emerald-300 ${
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
          </div>

          {/* Load Error Banner when existing data is present */}
          {loadError && hasInitialData && (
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
                <span>{loadError}</span>
              </div>

              <button
                type="button"
                onClick={() => void loadSettings()}
                disabled={isLoading || isSaving}
                className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-100 transition-colors duration-200 hover:border-red-400/50 hover:bg-red-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
              >
                Retry
              </button>
            </div>
          )}

          {/* Body Content */}
          <div className="mt-5">
            {isLoading && !hasInitialData ? (
              <div role="status" aria-live="polite" className="space-y-5">
                <p className="text-xs font-medium text-emerald-300/90">
                  Loading system settings...
                </p>

                <div aria-hidden="true" className="grid gap-5 md:grid-cols-2">
                  {[0, 1, 2, 3].map((panel) => (
                    <div
                      key={panel}
                      className="animate-pulse rounded-xl border border-white/10 bg-[#070B14]/60 p-5 motion-reduce:animate-none"
                    >
                      <div className="h-4 w-40 rounded bg-white/10" />
                      <div className="mt-2 h-3 w-56 rounded bg-white/[0.06]" />
                      <div className="mt-5 space-y-4">
                        <div className="space-y-2">
                          <div className="h-3 w-24 rounded bg-white/[0.08]" />
                          <div className="h-10 w-full rounded-xl bg-white/[0.06]" />
                        </div>
                        {panel < 2 && (
                          <div className="space-y-2">
                            <div className="h-3 w-28 rounded bg-white/[0.08]" />
                            <div className="h-10 w-full rounded-xl bg-white/[0.06]" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : loadError && !hasInitialData ? (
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
                  <span>{loadError}</span>
                </div>

                <button
                  type="button"
                  onClick={() => void loadSettings()}
                  disabled={isLoading}
                  className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-500/15 px-3.5 py-1.5 text-xs font-medium text-red-100 transition-colors duration-200 hover:border-red-400/50 hover:bg-red-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                >
                  Retry
                </button>
              </div>
            ) : draftSettings ? (
              <form
                onSubmit={handleSaveSettings}
                noValidate
                className="space-y-6"
              >
                {/* Save Feedback Banner */}
                {saveFeedback && (
                  <div
                    role={saveFeedback.type === "error" ? "alert" : "status"}
                    className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                      saveFeedback.type === "error"
                        ? "border-red-400/25 bg-red-500/10 text-red-200"
                        : "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                    }`}
                  >
                    {saveFeedback.type === "error" ? (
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
                    ) : (
                      <svg
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M20 6L9 17l-5-5"
                        />
                      </svg>
                    )}
                    <span>{saveFeedback.message}</span>
                  </div>
                )}

                {/* Responsive Two-Column Settings Grid */}
                <div className="grid gap-5 md:grid-cols-2">
                  {/* 1. General Settings */}
                  <fieldset className="rounded-xl border border-white/10 bg-[#070B14]/60 p-5">
                    <div className="mb-4 border-b border-white/5 pb-3">
                      <legend className="text-sm font-semibold text-white">
                        General Settings
                      </legend>
                      <p className="mt-0.5 text-xs text-gray-400">
                        Core agency identity and regional time configuration.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {/* agencyName */}
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="settings-agency-name"
                            className="text-xs font-medium text-gray-300"
                          >
                            Agency Name
                          </label>
                          {updatedAt?.agencyName && (
                            <span className="text-[11px] text-gray-500">
                              Updated {formatUpdatedAt(updatedAt.agencyName)}
                            </span>
                          )}
                        </div>
                        <input
                          id="settings-agency-name"
                          type="text"
                          maxLength={100}
                          value={draftSettings.agencyName}
                          onChange={(e) =>
                            handleFieldChange("agencyName", e.target.value)
                          }
                          onBlur={() =>
                            validateSingleField(
                              "agencyName",
                              draftSettings.agencyName,
                            )
                          }
                          disabled={isSaving || isLoading}
                          aria-invalid={Boolean(fieldErrors.agencyName)}
                          aria-describedby={
                            fieldErrors.agencyName
                              ? "settings-agency-name-error"
                              : undefined
                          }
                          placeholder="AI Growth Agency"
                          className={`mt-1.5 w-full rounded-xl border bg-[#0B1220]/85 px-3.5 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:bg-[#0B1220] focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none ${
                            fieldErrors.agencyName
                              ? "border-red-400/60 focus:border-red-400 focus:ring-red-400/20"
                              : "border-white/10 focus:border-emerald-400/60 focus:ring-emerald-400/20"
                          }`}
                        />
                        {fieldErrors.agencyName && (
                          <p
                            id="settings-agency-name-error"
                            role="alert"
                            className="mt-1.5 text-xs text-red-300"
                          >
                            {fieldErrors.agencyName}
                          </p>
                        )}
                      </div>

                      {/* timezone */}
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="settings-timezone"
                            className="text-xs font-medium text-gray-300"
                          >
                            Timezone
                          </label>
                          {updatedAt?.timezone && (
                            <span className="text-[11px] text-gray-500">
                              Updated {formatUpdatedAt(updatedAt.timezone)}
                            </span>
                          )}
                        </div>
                        <input
                          id="settings-timezone"
                          type="text"
                          list="admin-settings-iana-timezones"
                          maxLength={100}
                          value={draftSettings.timezone}
                          onChange={(e) =>
                            handleFieldChange("timezone", e.target.value)
                          }
                          onBlur={() =>
                            validateSingleField(
                              "timezone",
                              draftSettings.timezone,
                            )
                          }
                          disabled={isSaving || isLoading}
                          aria-invalid={Boolean(fieldErrors.timezone)}
                          aria-describedby={
                            fieldErrors.timezone
                              ? "settings-timezone-error"
                              : "settings-timezone-hint"
                          }
                          placeholder="Asia/Dhaka"
                          className={`mt-1.5 w-full rounded-xl border bg-[#0B1220]/85 px-3.5 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:bg-[#0B1220] focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none ${
                            fieldErrors.timezone
                              ? "border-red-400/60 focus:border-red-400 focus:ring-red-400/20"
                              : "border-white/10 focus:border-emerald-400/60 focus:ring-emerald-400/20"
                          }`}
                        />
                        <datalist id="admin-settings-iana-timezones">
                          {COMMON_IANA_TIMEZONES.map((tz) => (
                            <option key={tz} value={tz} />
                          ))}
                        </datalist>
                        {fieldErrors.timezone ? (
                          <p
                            id="settings-timezone-error"
                            role="alert"
                            className="mt-1.5 text-xs text-red-300"
                          >
                            {fieldErrors.timezone}
                          </p>
                        ) : (
                          <p
                            id="settings-timezone-hint"
                            className="mt-1.5 text-xs text-gray-500"
                          >
                            Enter a valid IANA timezone (e.g. Asia/Dhaka,
                            America/New_York, UTC).
                          </p>
                        )}
                      </div>
                    </div>
                  </fieldset>

                  {/* 2. Lead Notification Settings */}
                  <fieldset className="rounded-xl border border-white/10 bg-[#070B14]/60 p-5">
                    <div className="mb-4 border-b border-white/5 pb-3">
                      <legend className="text-sm font-semibold text-white">
                        Lead Notification Settings
                      </legend>
                      <p className="mt-0.5 text-xs text-gray-400">
                        Control email alerts for newly submitted customer leads.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {/* notificationEnabled */}
                      <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0B1220]/70 px-3.5 py-3">
                        <div className="min-w-0">
                          <label
                            htmlFor="settings-notification-enabled"
                            className="block text-xs font-medium text-gray-200"
                          >
                            Lead Email Notifications
                          </label>
                          <p className="mt-0.5 text-xs text-gray-400">
                            {draftSettings.notificationEnabled
                              ? "Alerts are active for incoming leads."
                              : "Email alerts are currently paused."}
                          </p>
                          {updatedAt?.notificationEnabled && (
                            <p className="mt-1 text-[11px] text-gray-500">
                              Updated{" "}
                              {formatUpdatedAt(updatedAt.notificationEnabled)}
                            </p>
                          )}
                        </div>

                        <button
                          id="settings-notification-enabled"
                          type="button"
                          role="switch"
                          aria-checked={draftSettings.notificationEnabled}
                          disabled={isSaving || isLoading}
                          onClick={() =>
                            handleFieldChange(
                              "notificationEnabled",
                              !draftSettings.notificationEnabled,
                            )
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none ${
                            draftSettings.notificationEnabled
                              ? "border-emerald-400/50 bg-emerald-500/35"
                              : "border-white/15 bg-white/10"
                          }`}
                        >
                          <span className="sr-only">
                            Toggle lead email notifications
                          </span>
                          <span
                            aria-hidden="true"
                            className={`inline-block h-4 w-4 rounded-full transition-transform duration-200 motion-reduce:transition-none ${
                              draftSettings.notificationEnabled
                                ? "translate-x-5 bg-emerald-300"
                                : "translate-x-1 bg-gray-400"
                            }`}
                          />
                        </button>
                      </div>
                      {fieldErrors.notificationEnabled && (
                        <p role="alert" className="text-xs text-red-300">
                          {fieldErrors.notificationEnabled}
                        </p>
                      )}

                      {/* notificationEmail */}
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="settings-notification-email"
                            className="text-xs font-medium text-gray-300"
                          >
                            Notification Email
                          </label>
                          {updatedAt?.notificationEmail && (
                            <span className="text-[11px] text-gray-500">
                              Updated{" "}
                              {formatUpdatedAt(updatedAt.notificationEmail)}
                            </span>
                          )}
                        </div>
                        <input
                          id="settings-notification-email"
                          type="email"
                          maxLength={150}
                          value={draftSettings.notificationEmail}
                          onChange={(e) =>
                            handleFieldChange(
                              "notificationEmail",
                              e.target.value,
                            )
                          }
                          onBlur={() =>
                            validateSingleField(
                              "notificationEmail",
                              draftSettings.notificationEmail,
                            )
                          }
                          disabled={isSaving || isLoading}
                          aria-invalid={Boolean(fieldErrors.notificationEmail)}
                          aria-describedby={
                            fieldErrors.notificationEmail
                              ? "settings-notification-email-error"
                              : undefined
                          }
                          placeholder="alerts@aigrowthagency.com"
                          className={`mt-1.5 w-full rounded-xl border bg-[#0B1220]/85 px-3.5 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:bg-[#0B1220] focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none ${
                            fieldErrors.notificationEmail
                              ? "border-red-400/60 focus:border-red-400 focus:ring-red-400/20"
                              : "border-white/10 focus:border-emerald-400/60 focus:ring-emerald-400/20"
                          }`}
                        />
                        {fieldErrors.notificationEmail && (
                          <p
                            id="settings-notification-email-error"
                            role="alert"
                            className="mt-1.5 text-xs text-red-300"
                          >
                            {fieldErrors.notificationEmail}
                          </p>
                        )}
                      </div>
                    </div>
                  </fieldset>

                  {/* 3. CRM Settings */}
                  <fieldset className="rounded-xl border border-white/10 bg-[#070B14]/60 p-5">
                    <div className="mb-4 border-b border-white/5 pb-3">
                      <legend className="text-sm font-semibold text-white">
                        CRM Settings
                      </legend>
                      <p className="mt-0.5 text-xs text-gray-400">
                        Default pipeline status assigned to newly captured
                        leads.
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="settings-default-lead-status"
                          className="text-xs font-medium text-gray-300"
                        >
                          Default Lead Status
                        </label>
                        {updatedAt?.defaultLeadStatus && (
                          <span className="text-[11px] text-gray-500">
                            Updated{" "}
                            {formatUpdatedAt(updatedAt.defaultLeadStatus)}
                          </span>
                        )}
                      </div>

                      <div className="relative mt-1.5">
                        <select
                          id="settings-default-lead-status"
                          value={draftSettings.defaultLeadStatus}
                          onChange={(e) => {
                            const nextValue = e.target
                              .value as DefaultLeadStatus;
                            handleFieldChange("defaultLeadStatus", nextValue);
                            validateSingleField("defaultLeadStatus", nextValue);
                          }}
                          disabled={isSaving || isLoading}
                          aria-invalid={Boolean(fieldErrors.defaultLeadStatus)}
                          aria-describedby={
                            fieldErrors.defaultLeadStatus
                              ? "settings-default-lead-status-error"
                              : undefined
                          }
                          className={`w-full appearance-none rounded-xl border bg-[#0B1220]/85 py-2.5 pl-3.5 pr-9 text-sm text-white outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:bg-[#0B1220] focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none ${
                            fieldErrors.defaultLeadStatus
                              ? "border-red-400/60 focus:border-red-400 focus:ring-red-400/20"
                              : "border-white/10 focus:border-emerald-400/60 focus:ring-emerald-400/20"
                          }`}
                        >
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

                      {fieldErrors.defaultLeadStatus && (
                        <p
                          id="settings-default-lead-status-error"
                          role="alert"
                          className="mt-1.5 text-xs text-red-300"
                        >
                          {fieldErrors.defaultLeadStatus}
                        </p>
                      )}
                    </div>
                  </fieldset>

                  {/* 4. Analytics Preferences */}
                  <fieldset className="rounded-xl border border-white/10 bg-[#070B14]/60 p-5">
                    <div className="mb-4 border-b border-white/5 pb-3">
                      <legend className="text-sm font-semibold text-white">
                        Analytics Preferences
                      </legend>
                      <p className="mt-0.5 text-xs text-gray-400">
                        Default reporting window stored in system configuration.
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="settings-analytics-date-range"
                          className="text-xs font-medium text-gray-300"
                        >
                          Default Date Range Preset
                        </label>
                        {updatedAt?.analyticsDateRange && (
                          <span className="text-[11px] text-gray-500">
                            Updated{" "}
                            {formatUpdatedAt(updatedAt.analyticsDateRange)}
                          </span>
                        )}
                      </div>

                      <div className="relative mt-1.5">
                        <select
                          id="settings-analytics-date-range"
                          value={draftSettings.analyticsDateRange}
                          onChange={(e) => {
                            const nextValue = e.target
                              .value as AnalyticsDateRangePreset;
                            handleFieldChange("analyticsDateRange", nextValue);
                            validateSingleField(
                              "analyticsDateRange",
                              nextValue,
                            );
                          }}
                          disabled={isSaving || isLoading}
                          aria-invalid={Boolean(fieldErrors.analyticsDateRange)}
                          aria-describedby={
                            fieldErrors.analyticsDateRange
                              ? "settings-analytics-date-range-error"
                              : undefined
                          }
                          className={`w-full appearance-none rounded-xl border bg-[#0B1220]/85 py-2.5 pl-3.5 pr-9 text-sm text-white outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:bg-[#0B1220] focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none ${
                            fieldErrors.analyticsDateRange
                              ? "border-red-400/60 focus:border-red-400 focus:ring-red-400/20"
                              : "border-white/10 focus:border-emerald-400/60 focus:ring-emerald-400/20"
                          }`}
                        >
                          {ALLOWED_ANALYTICS_DATE_RANGES.map((rangeOption) => (
                            <option
                              key={rangeOption}
                              value={rangeOption}
                              className="bg-[#0B1220] text-white"
                            >
                              {ANALYTICS_RANGE_LABELS[rangeOption]}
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

                      {fieldErrors.analyticsDateRange && (
                        <p
                          id="settings-analytics-date-range-error"
                          role="alert"
                          className="mt-1.5 text-xs text-red-300"
                        >
                          {fieldErrors.analyticsDateRange}
                        </p>
                      )}
                    </div>
                  </fieldset>
                </div>

                {/* Form Action Bar */}
                <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#070B14]/55 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-gray-400">
                    {hasUnsavedChanges
                      ? `Pending changes: ${changedKeys.join(", ")}`
                      : "All settings match the latest saved configuration."}
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleResetChanges}
                      disabled={!hasUnsavedChanges || isSaving || isLoading}
                      className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-gray-300 transition-[background-color,border-color,color] duration-200 hover:border-white/25 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none"
                    >
                      Reset Changes
                    </button>

                    <button
                      type="submit"
                      disabled={!hasUnsavedChanges || isSaving || isLoading}
                      aria-busy={isSaving}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-400/15 px-4 py-2 text-xs font-medium text-emerald-200 transition-[background-color,border-color,color,transform] duration-200 hover:border-emerald-400/55 hover:bg-emerald-400/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B14] active:scale-[0.98] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/[0.04] disabled:text-gray-500 motion-reduce:transition-none motion-reduce:active:scale-100"
                    >
                      {isSaving && (
                        <svg
                          aria-hidden="true"
                          className="h-3.5 w-3.5 animate-spin text-emerald-300 motion-reduce:animate-none"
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
                      <span>{isSaving ? "Saving..." : "Save Settings"}</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : null}
          </div>

          {/* Footer Status */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-4 text-xs">
            <span className="inline-flex items-center gap-2 font-medium text-emerald-400">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-400"
              />
              {isLoading && !hasInitialData
                ? "Loading configuration..."
                : isSaving
                  ? "Saving settings..."
                  : loadError && !hasInitialData
                    ? "Unable to load settings"
                    : hasUnsavedChanges
                      ? "Unsaved changes pending"
                      : "Configuration up to date"}
            </span>
            <span className="text-gray-500">System Configuration</span>
          </div>
        </div>
      </div>
    </section>
  );
});

export default SystemSettingsSection;
