"use client";

import { ONBOARDING_STATUSES, type OnboardingStatus } from "@/lib/onboarding/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminOnboardingStatusForm({
  id,
  currentStatus,
  internalNotes,
}: {
  id: string;
  currentStatus: OnboardingStatus;
  internalNotes?: string | null;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [notes, setNotes] = useState(internalNotes ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(nextStatus?: OnboardingStatus) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/business-onboarding/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus ?? status,
          internalNotes: notes,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!response.ok || !data?.ok) {
        setMessage(data?.error || "Update failed");
        return;
      }
      if (nextStatus) setStatus(nextStatus);
      setMessage("Saved.");
      router.refresh();
    } catch {
      setMessage("Update failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="ob-status" className="text-sm font-medium text-navy">
            Status
          </label>
          <select
            id="ob-status"
            className="mt-1.5 block rounded-sm border border-sand-dark bg-cream px-3 py-2 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value as OnboardingStatus)}
          >
            {ONBOARDING_STATUSES.filter((s) => s !== "draft").map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void save()}
          className="rounded-sm bg-navy px-4 py-2 text-sm font-semibold text-cream disabled:opacity-60"
        >
          {busy ? "Saving…" : "Update"}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["needs-information", "Needs information"],
            ["ready-to-publish", "Ready to publish"],
            ["published", "Published"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            disabled={busy}
            onClick={() => void save(value)}
            className="rounded-sm border border-sand-dark px-3 py-1.5 text-xs text-navy"
          >
            {label}
          </button>
        ))}
      </div>
      <div>
        <label htmlFor="ob-notes" className="text-sm font-medium text-navy">
          Internal notes
        </label>
        <textarea
          id="ob-notes"
          rows={3}
          className="mt-1.5 w-full rounded-sm border border-sand-dark bg-cream px-3 py-2 text-sm"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      {message ? <p className="text-sm text-navy/70">{message}</p> : null}
    </div>
  );
}
