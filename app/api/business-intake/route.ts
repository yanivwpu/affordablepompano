import { checkInquiryRateLimit } from "@/lib/inquiries/rateLimit";
import { sendBusinessIntakeNotification } from "@/lib/intake/notify";
import { insertBusinessIntake } from "@/lib/intake/repository";
import {
  INTAKE_ERROR_MESSAGE,
  INTAKE_SAVED_EMAIL_FAILED_MESSAGE,
  INTAKE_SUCCESS_MESSAGE,
} from "@/lib/intake/types";
import { validateBusinessIntakePayload } from "@/lib/intake/validate";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: Request) {
  try {
    const rate = checkInquiryRateLimit(`intake:${clientIp(request)}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: INTAKE_ERROR_MESSAGE },
        { status: 429 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: INTAKE_ERROR_MESSAGE },
        { status: 400 },
      );
    }

    const validated = validateBusinessIntakePayload(body);
    if (!validated.ok) {
      return NextResponse.json(
        { ok: false, error: validated.error },
        { status: 400 },
      );
    }

    if (validated.honeypotTriggered) {
      return NextResponse.json({
        ok: true,
        message: INTAKE_SUCCESS_MESSAGE,
      });
    }

    let record;
    try {
      record = await insertBusinessIntake(validated.data);
    } catch (error) {
      console.error("[business-intake] database save failed", {
        error: error instanceof Error ? error.message : "unknown",
        businessName: validated.data.business.name,
      });
      return NextResponse.json(
        { ok: false, error: INTAKE_ERROR_MESSAGE },
        { status: 500 },
      );
    }

    try {
      await sendBusinessIntakeNotification(record);
    } catch (error) {
      console.error("[business-intake] notification failed after save", {
        id: record.id,
        error: error instanceof Error ? error.message : "unknown",
      });
      return NextResponse.json({
        ok: true,
        id: record.id,
        message: INTAKE_SAVED_EMAIL_FAILED_MESSAGE,
        notificationFailed: true,
      });
    }

    return NextResponse.json({
      ok: true,
      id: record.id,
      message: INTAKE_SUCCESS_MESSAGE,
    });
  } catch (error) {
    console.error("[business-intake] unexpected error", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      { ok: false, error: INTAKE_ERROR_MESSAGE },
      { status: 500 },
    );
  }
}
