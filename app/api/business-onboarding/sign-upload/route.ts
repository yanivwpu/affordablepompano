import { v2 as cloudinary } from "cloudinary";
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

/** Returns signed upload params for direct-to-Cloudinary browser uploads. */
export async function POST(request: Request) {
  try {
    const rate = checkInquiryRateLimit(`onboarding-sign:${clientIp(request)}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many requests." },
        { status: 429 },
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { ok: false, error: "Cloudinary is not configured." },
        { status: 503 },
      );
    }

    const body = (await request.json().catch(() => null)) as {
      kind?: string;
    } | null;
    const kind = body?.kind ?? "gallery";
    const folder =
      process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() ||
      "affordablepompano/business-onboarding";
    const timestamp = Math.round(Date.now() / 1000);
    const paramsToSign = {
      timestamp,
      folder: `${folder}/${kind}`,
    };
    cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      apiSecret,
    );

    return NextResponse.json({
      ok: true,
      cloudName,
      apiKey,
      timestamp,
      signature,
      folder: paramsToSign.folder,
    });
  } catch (error) {
    console.error("[business-onboarding/sign-upload] failed", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      { ok: false, error: "Could not authorize upload." },
      { status: 500 },
    );
  }
}
