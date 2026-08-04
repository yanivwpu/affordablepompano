import {
  clearAdminSessionCookie,
  setAdminSessionCookie,
  verifyAdminCredentials,
} from "@/lib/admin/auth";
import { checkInquiryRateLimit } from "@/lib/inquiries/rateLimit";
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
    const rate = checkInquiryRateLimit(`admin-login:${clientIp(request)}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many attempts." },
        { status: 429 },
      );
    }

    const body = (await request.json().catch(() => null)) as {
      password?: string;
      email?: string;
    } | null;

    if (
      !verifyAdminCredentials({
        password: body?.password ?? "",
        email: body?.email,
      })
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid credentials." },
        { status: 401 },
      );
    }

    await setAdminSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/login] failed", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      { ok: false, error: "Login unavailable." },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
