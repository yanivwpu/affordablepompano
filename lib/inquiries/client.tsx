"use client";

import {
  INQUIRY_ERROR_MESSAGE,
  INQUIRY_SUCCESS_MESSAGE,
  type InquiryPayload,
} from "@/lib/inquiries/types";

export async function submitInquiry(
  payload: InquiryPayload,
): Promise<{ ok: true; message: string } | { ok: false; error: string }> {
  try {
    const response = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        pageUrl:
          payload.pageUrl ||
          (typeof window !== "undefined" ? window.location.href : ""),
      }),
    });

    const data = (await response.json().catch(() => null)) as {
      ok?: boolean;
      message?: string;
      error?: string;
    } | null;

    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        error: data?.error || INQUIRY_ERROR_MESSAGE,
      };
    }

    return {
      ok: true,
      message: data.message || INQUIRY_SUCCESS_MESSAGE,
    };
  } catch {
    return { ok: false, error: INQUIRY_ERROR_MESSAGE };
  }
}

/** Visually hidden honeypot field — bots often fill "website". */
export function HoneypotField({
  id = "inquiry-website",
  value,
  onChange,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: "-10000px",
        top: "auto",
        width: 1,
        height: 1,
        overflow: "hidden",
      }}
    >
      <label htmlFor={id}>Website</label>
      <input
        id={id}
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
