import { checkInquiryRateLimit } from "@/lib/inquiries/rateLimit";
import { sendOnboardingNotifications } from "@/lib/onboarding/notify";
import {
  createDraftOnboarding,
  createFinalOnboarding,
  finalizeOnboarding,
  updateDraftOnboarding,
} from "@/lib/onboarding/repository";
import {
  ONBOARDING_ERROR_MESSAGE,
  ONBOARDING_SAVED_EMAIL_FAILED_MESSAGE,
  ONBOARDING_SUCCESS_MESSAGE,
} from "@/lib/onboarding/types";
import { validateOnboardingPayload } from "@/lib/onboarding/validate";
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
    const rate = checkInquiryRateLimit(`onboarding:${clientIp(request)}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: ONBOARDING_ERROR_MESSAGE },
        { status: 429 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: ONBOARDING_ERROR_MESSAGE },
        { status: 400 },
      );
    }

    const actionRec = body as { action?: string; id?: string };
    const action = actionRec.action ?? "submit";
    const mode = action === "draft" || action === "update-draft" ? "draft" : "final";

    const validated = validateOnboardingPayload(body, mode);
    if (!validated.ok) {
      return NextResponse.json(
        { ok: false, error: validated.error },
        { status: 400 },
      );
    }

    if (validated.honeypotTriggered) {
      return NextResponse.json({
        ok: true,
        message: ONBOARDING_SUCCESS_MESSAGE,
        fake: true,
      });
    }

    const { data, packageLabel, directory } = validated;

    if (action === "draft") {
      const record = await createDraftOnboarding(
        data,
        packageLabel,
        directory.submissionReferencePrefix,
      );
      return NextResponse.json({
        ok: true,
        id: record.id,
        submissionReference: record.submissionReference,
        status: record.status,
        draftSaved: true,
      });
    }

    if (action === "update-draft") {
      const id = typeof actionRec.id === "string" ? actionRec.id : "";
      if (!id) {
        return NextResponse.json(
          { ok: false, error: "Missing draft id." },
          { status: 400 },
        );
      }
      const record = await updateDraftOnboarding(id, data, packageLabel);
      if (!record) {
        return NextResponse.json(
          { ok: false, error: "Draft not found or already submitted." },
          { status: 404 },
        );
      }
      return NextResponse.json({
        ok: true,
        id: record.id,
        submissionReference: record.submissionReference,
        status: record.status,
        draftSaved: true,
      });
    }

    // finalize or create-final
    let record;
    try {
      if (typeof actionRec.id === "string" && actionRec.id) {
        record = await finalizeOnboarding(actionRec.id, data, packageLabel);
        if (!record) {
          return NextResponse.json(
            { ok: false, error: "Draft not found." },
            { status: 404 },
          );
        }
      } else {
        record = await createFinalOnboarding(
          data,
          packageLabel,
          directory.submissionReferencePrefix,
        );
      }
    } catch (error) {
      console.error("[business-onboarding] save failed", {
        error: error instanceof Error ? error.message : "unknown",
      });
      return NextResponse.json(
        { ok: false, error: ONBOARDING_ERROR_MESSAGE },
        { status: 500 },
      );
    }

    // Already submitted previously (idempotent)
    if (record.status !== "received" && record.submittedAt) {
      return NextResponse.json({
        ok: true,
        id: record.id,
        submissionReference: record.submissionReference,
        message: ONBOARDING_SUCCESS_MESSAGE,
        alreadySubmitted: true,
      });
    }

    try {
      const mail = await sendOnboardingNotifications({ record, directory });
      if (!mail.internalOk || !mail.customerOk) {
        return NextResponse.json({
          ok: true,
          id: record.id,
          submissionReference: record.submissionReference,
          businessName: record.business.name,
          packageLabel: record.packageLabel,
          contactEmail: record.contact.email,
          message: ONBOARDING_SAVED_EMAIL_FAILED_MESSAGE,
          notificationFailed: true,
        });
      }
    } catch (error) {
      console.error("[business-onboarding] notification failed after save", {
        id: record.id,
        error: error instanceof Error ? error.message : "unknown",
      });
      return NextResponse.json({
        ok: true,
        id: record.id,
        submissionReference: record.submissionReference,
        businessName: record.business.name,
        packageLabel: record.packageLabel,
        contactEmail: record.contact.email,
        message: ONBOARDING_SAVED_EMAIL_FAILED_MESSAGE,
        notificationFailed: true,
      });
    }

    return NextResponse.json({
      ok: true,
      id: record.id,
      submissionReference: record.submissionReference,
      businessName: record.business.name,
      packageLabel: record.packageLabel,
      contactEmail: record.contact.email,
      message: ONBOARDING_SUCCESS_MESSAGE,
    });
  } catch (error) {
    console.error("[business-onboarding] unexpected error", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      { ok: false, error: ONBOARDING_ERROR_MESSAGE },
      { status: 500 },
    );
  }
}
