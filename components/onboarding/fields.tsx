"use client";

import { inputClass, labelClass } from "@/components/onboarding/formState";
import type { MediaAsset } from "@/lib/onboarding/types";
import { useState, type ReactNode } from "react";

type UploadKind = "logo" | "cover" | "owner" | "gallery" | "promo";

async function uploadFile(file: File, kind: UploadKind): Promise<MediaAsset> {
  const body = new FormData();
  body.append("file", file);
  body.append("kind", kind);
  const response = await fetch("/api/business-onboarding/upload", {
    method: "POST",
    body,
  });
  const data = (await response.json().catch(() => null)) as {
    ok?: boolean;
    error?: string;
    asset?: MediaAsset;
  } | null;
  if (!response.ok || !data?.ok || !data.asset) {
    throw new Error(data?.error || "Upload failed");
  }
  return data.asset;
}

export function Field({
  label,
  htmlFor,
  required,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
        {required ? <span className="text-coral"> *</span> : null}
      </label>
      {children}
      {hint ? <p className="mt-1 text-xs text-navy/55">{hint}</p> : null}
    </div>
  );
}

export function MediaUploadField({
  label,
  kind,
  required,
  value,
  onChange,
  hint,
}: {
  label: string;
  kind: UploadKind;
  required?: boolean;
  value: MediaAsset | null;
  onChange: (asset: MediaAsset | null) => void;
  hint?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    setProgress(30);
    try {
      const asset = await uploadFile(file, kind);
      setProgress(100);
      onChange(asset);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setProgress(0);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className={labelClass}>
        {label}
        {required ? <span className="text-coral"> *</span> : null}
      </p>
      {hint ? <p className="mt-1 text-xs text-navy/55">{hint}</p> : null}
      <div
        className={`mt-2 rounded-sm border border-dashed px-4 py-6 text-center transition ${
          dragOver
            ? "border-teal bg-teal/10"
            : "border-sand-dark bg-background/60"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
      >
        <p className="text-sm text-navy/70">
          Drag & drop or{" "}
          <label className="cursor-pointer font-medium text-teal underline-offset-2 hover:underline">
            browse
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={busy}
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
          </label>
        </p>
        {busy ? (
          <div className="mx-auto mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-sand">
            <div
              className="h-full bg-teal transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        ) : null}
      </div>
      {value?.url ? (
        <div className="mt-3 flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value.url}
            alt=""
            className="h-24 w-auto max-w-full rounded-sm border border-sand-dark/50 object-cover"
          />
          <button
            type="button"
            className="text-sm text-coral underline-offset-2 hover:underline"
            onClick={() => onChange(null)}
          >
            Remove
          </button>
        </div>
      ) : null}
      {error ? <p className="mt-2 text-sm text-coral">{error}</p> : null}
    </div>
  );
}

export { inputClass, labelClass };
