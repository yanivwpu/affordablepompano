import { sendInquiryEmail } from "@/lib/inquiries/send";
import { checkInquiryRateLimit } from "@/lib/inquiries/rateLimit";
import {
  INQUIRY_ERROR_MESSAGE,
  INQUIRY_SUCCESS_MESSAGE,
} from "@/lib/inquiries/types";
import { validateInquiryPayload } from "@/lib/inquiries/validate";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export async function POST(request: Request) {
  try {
    const rate = checkInquiryRateLimit(clientIp(request));
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: INQUIRY_ERROR_MESSAGE },
        {
          status: 429,
          headers: rate.retryAfterSec
            ? { "Retry-After": String(rate.retryAfterSec) }
            : undefined,
        },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: INQUIRY_ERROR_MESSAGE },
        { status: 400 },
      );
    }

    const validated = validateInquiryPayload(body);
    if (!validated.ok) {
      return NextResponse.json(
        { ok: false, error: validated.error },
        { status: 400 },
      );
    }

    // Honeypot filled — acknowledge without sending mail.
    if (validated.honeypotTriggered) {
      return NextResponse.json({
        ok: true,
        message: INQUIRY_SUCCESS_MESSAGE,
      });
    }

    try {
      await sendInquiryEmail(validated.payload);
    } catch (error) {
      console.error("[inquiries] send failed", {
        formType: validated.payload.type,
        name: validated.payload.name,
        email: validated.payload.email,
        error: error instanceof Error ? error.message : "unknown",
      });
      return NextResponse.json(
        { ok: false, error: INQUIRY_ERROR_MESSAGE },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      message: INQUIRY_SUCCESS_MESSAGE,
    });
  } catch (error) {
    console.error("[inquiries] unexpected error", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      { ok: false, error: INQUIRY_ERROR_MESSAGE },
      { status: 500 },
    );
  }
}
