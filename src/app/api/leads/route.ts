import { NextResponse } from "next/server";

const UPSTREAM_TIMEOUT_MS = 10_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function jsonNoStore(data: Record<string, unknown>, status: number) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function getAppsScriptConfig():
  | { ok: true; url: string; secret: string }
  | { ok: false; response: NextResponse } {
  const rawUrl = process.env.GOOGLE_SCRIPT_URL?.trim() ?? "";
  const secret = process.env.GOOGLE_SCRIPT_SECRET ?? "";

  if (!rawUrl || !secret.trim()) {
    console.error("Google Apps Script environment variables are missing.");
    return {
      ok: false,
      response: jsonNoStore(
        { success: false, message: "Server configuration error." },
        500,
      ),
    };
  }

  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error("Unsupported protocol.");
    }

    return { ok: true, url: url.toString(), secret };
  } catch {
    console.error("Google Apps Script URL configuration is invalid.");
    return {
      ok: false,
      response: jsonNoStore(
        { success: false, message: "Server configuration error." },
        500,
      ),
    };
  }
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonNoStore(
      { success: false, message: "Invalid JSON payload." },
      400,
    );
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return jsonNoStore(
      { success: false, message: "Invalid request payload." },
      400,
    );
  }

  const body = payload as Record<string, unknown>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const business =
    typeof body.business === "string" ? body.business.trim() : "";
  const service = typeof body.service === "string" ? body.service.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const website = typeof body.website === "string" ? body.website.trim() : "";

  if (
    !name ||
    !email ||
    !service ||
    !message ||
    name.length > 100 ||
    email.length > 150 ||
    business.length > 150 ||
    service.length > 100 ||
    message.length > 3000 ||
    (body.website !== undefined && typeof body.website !== "string")
  ) {
    return jsonNoStore(
      { success: false, message: "Please check the required fields." },
      400,
    );
  }

  if (!EMAIL_PATTERN.test(email)) {
    return jsonNoStore(
      { success: false, message: "Please enter a valid email address." },
      400,
    );
  }

  if (website) {
    return jsonNoStore(
      { success: false, message: "Invalid submission." },
      400,
    );
  }

  const config = getAppsScriptConfig();
  if (!config.ok) {
    return config.response;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let upstreamResponse: Response;
  let responseText: string;

  try {
    upstreamResponse = await fetch(config.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        business,
        service,
        message,
        website,
        secret: config.secret,
      }),
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
    });
    responseText = await upstreamResponse.text();
  } catch (error) {
    const timedOut =
      controller.signal.aborted ||
      (error instanceof Error && error.name === "AbortError");
    console.error(
      timedOut
        ? "Google Apps Script lead request timed out."
        : "Google Apps Script lead request failed.",
    );

    return jsonNoStore(
      {
        success: false,
        message: timedOut
          ? "Submission timed out. Please try again."
          : "Unable to submit your message. Please try again later.",
      },
      timedOut ? 504 : 502,
    );
  } finally {
    clearTimeout(timeoutId);
  }

  let result: unknown;
  try {
    result = JSON.parse(responseText);
  } catch {
    console.error("Google Apps Script returned an invalid lead response.");
    return jsonNoStore(
      {
        success: false,
        message: "Unable to submit your message. Please try again later.",
      },
      502,
    );
  }

  if (
    !upstreamResponse.ok ||
    !result ||
    typeof result !== "object" ||
    Array.isArray(result) ||
    (result as Record<string, unknown>).success !== true
  ) {
    console.error("Google Apps Script rejected the lead submission.");
    return jsonNoStore(
      {
        success: false,
        message: "Unable to submit your message. Please try again later.",
      },
      502,
    );
  }

  return jsonNoStore(
    {
      success: true,
      message: "Your message has been submitted successfully.",
    },
    200,
  );
}
