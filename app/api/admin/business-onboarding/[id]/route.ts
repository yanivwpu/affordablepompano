import { isAdminAuthenticated } from "@/lib/admin/auth";
import {
  getOnboardingById,
  updateInternalNotes,
  updateOnboardingStatus,
} from "@/lib/onboarding/repository";
import { ONBOARDING_STATUSES, type OnboardingStatus } from "@/lib/onboarding/types";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const record = await getOnboardingById(id);
  if (!record || record.status === "draft") {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, onboarding: record });
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    status?: string;
    internalNotes?: string;
  } | null;

  const existing = await getOnboardingById(id);
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  if (typeof body?.internalNotes === "string") {
    await updateInternalNotes(id, body.internalNotes);
  }

  if (body?.status) {
    if (
      !(ONBOARDING_STATUSES as readonly string[]).includes(body.status) ||
      body.status === "draft"
    ) {
      return NextResponse.json({ ok: false, error: "Invalid status" }, { status: 400 });
    }
    const updated = await updateOnboardingStatus(
      id,
      body.status as OnboardingStatus,
    );
    return NextResponse.json({ ok: true, onboarding: updated });
  }

  const refreshed = await getOnboardingById(id);
  return NextResponse.json({ ok: true, onboarding: refreshed });
}
