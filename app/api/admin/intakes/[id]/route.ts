import { isAdminAuthenticated } from "@/lib/admin/auth";
import {
  getBusinessIntakeById,
  updateBusinessIntakeStatus,
} from "@/lib/intake/repository";
import { INTAKE_STATUSES, type IntakeStatus } from "@/lib/intake/types";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    status?: string;
  } | null;
  const status = body?.status;
  if (!status || !(INTAKE_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ ok: false, error: "Invalid status" }, { status: 400 });
  }

  const existing = await getBusinessIntakeById(id);
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }

  const updated = await updateBusinessIntakeStatus(id, status as IntakeStatus);
  return NextResponse.json({ ok: true, intake: updated });
}
