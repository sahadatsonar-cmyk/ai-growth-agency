import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getSystemSettings,
  SettingsConfigurationError,
  SettingsTimeoutError,
  SettingsUpstreamError,
  SettingsValidationError,
  updateSystemSettings,
} from "@/lib/settings/service";
import type {
  SettingsGetApiResponse,
  SettingsUpdateApiResponse,
} from "@/lib/settings/types";
import { validateSettingsUpdatePayload } from "@/lib/settings/validation";

function jsonNoStore<
  T extends SettingsGetApiResponse | SettingsUpdateApiResponse,
>(body: T, status: number): NextResponse<T> {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(): Promise<NextResponse<SettingsGetApiResponse>> {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return jsonNoStore(
        {
          success: false,
          error: "Unauthorized.",
        },
        401,
      );
    }

    const result = await getSystemSettings();

    return jsonNoStore(
      {
        success: true,
        settings: result.settings,
        updatedAt: result.updatedAt,
      },
      200,
    );
  } catch (error) {
    if (error instanceof SettingsConfigurationError) {
      console.error("Admin settings GET configuration error.");
      return jsonNoStore(
        {
          success: false,
          error: "Server configuration error.",
        },
        500,
      );
    }

    if (error instanceof SettingsTimeoutError) {
      console.error("Admin settings GET upstream timeout.");
      return jsonNoStore(
        {
          success: false,
          error: "Upstream request timed out.",
        },
        504,
      );
    }

    if (error instanceof SettingsUpstreamError) {
      console.error("Admin settings GET upstream error.");
      return jsonNoStore(
        {
          success: false,
          error: "Unable to load settings.",
        },
        502,
      );
    }

    console.error("Admin settings GET unexpected error.");
    return jsonNoStore(
      {
        success: false,
        error: "Unable to process request.",
      },
      500,
    );
  }
}

export async function PATCH(
  request: Request,
): Promise<NextResponse<SettingsUpdateApiResponse>> {
  try {
    const authenticated = await isAdminAuthenticated();
    if (!authenticated) {
      return jsonNoStore(
        {
          success: false,
          error: "Unauthorized.",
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
          error: "Invalid JSON payload.",
        },
        400,
      );
    }

    const validation = validateSettingsUpdatePayload(body);
    if (!validation.ok) {
      return jsonNoStore(
        {
          success: false,
          error: validation.error,
        },
        400,
      );
    }

    const result = await updateSystemSettings(validation.updates);

    return jsonNoStore(
      {
        success: true,
        message: result.message,
        updatedKeys: result.updatedKeys,
        settings: result.settings,
        updatedAt: result.updatedAt,
      },
      200,
    );
  } catch (error) {
    if (error instanceof SettingsValidationError) {
      return jsonNoStore(
        {
          success: false,
          error: error.message,
        },
        400,
      );
    }

    if (error instanceof SettingsConfigurationError) {
      console.error("Admin settings PATCH configuration error.");
      return jsonNoStore(
        {
          success: false,
          error: "Server configuration error.",
        },
        500,
      );
    }

    if (error instanceof SettingsTimeoutError) {
      console.error("Admin settings PATCH upstream timeout.");
      return jsonNoStore(
        {
          success: false,
          error: "Upstream request timed out.",
        },
        504,
      );
    }

    if (error instanceof SettingsUpstreamError) {
      console.error("Admin settings PATCH upstream error.");
      return jsonNoStore(
        {
          success: false,
          error: "Unable to update settings.",
        },
        502,
      );
    }

    console.error("Admin settings PATCH unexpected error.");
    return jsonNoStore(
      {
        success: false,
        error: "Unable to process request.",
      },
      500,
    );
  }
}
