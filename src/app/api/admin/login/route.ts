import { NextResponse } from "next/server";
import { verifyAdminPassword, createAdminSession } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || !("password" in body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request." },
        { status: 400 },
      );
    }

    const password = (body as { password?: unknown }).password;

    if (
      typeof password !== "string" ||
      password.length === 0 ||
      password.length > 256
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid password." },
        { status: 400 },
      );
    }

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { success: false, message: "Incorrect password." },
        { status: 401 },
      );
    }

    await createAdminSession();

    return NextResponse.json(
      {
        success: true,
        message: "Login successful.",
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process login." },
      { status: 500 },
    );
  }
}
