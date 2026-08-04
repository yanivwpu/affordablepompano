import { checkInquiryRateLimit } from "@/lib/inquiries/rateLimit";
import {
  isAllowedMime,
  maxBytesForKind,
  uploadImageBuffer,
  type UploadKind,
} from "@/lib/onboarding/cloudinary";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const KINDS: UploadKind[] = ["logo", "cover", "owner", "gallery", "promo"];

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
    const rate = checkInquiryRateLimit(`onboarding-upload:${clientIp(request)}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many uploads. Please try again later." },
        { status: 429 },
      );
    }

    const form = await request.formData();
    const kindRaw = String(form.get("kind") ?? "");
    const kind = KINDS.find((item) => item === kindRaw);
    if (!kind) {
      return NextResponse.json(
        { ok: false, error: "Invalid upload kind." },
        { status: 400 },
      );
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Missing file." },
        { status: 400 },
      );
    }

    if (!isAllowedMime(file.type)) {
      return NextResponse.json(
        { ok: false, error: "Only JPG, PNG, or WebP images are allowed." },
        { status: 400 },
      );
    }

    if (file.size > maxBytesForKind(kind)) {
      return NextResponse.json(
        {
          ok: false,
          error: "File exceeds the size limit for this field.",
        },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadImageBuffer({
      buffer,
      mime: file.type,
      kind,
    });

    return NextResponse.json({
      ok: true,
      asset: {
        url: uploaded.url,
        publicId: uploaded.publicId,
        bytes: uploaded.bytes,
        format: uploaded.format,
        width: uploaded.width,
        height: uploaded.height,
      },
    });
  } catch (error) {
    console.error("[business-onboarding/upload] failed", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      {
        ok: false,
        error:
          "Upload failed. Cloudinary may not be configured yet. Please try again later.",
      },
      { status: 500 },
    );
  }
}
