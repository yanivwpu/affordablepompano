"use client";

import { INTAKE_STATUSES, type IntakeStatus } from "@/lib/intake/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminIntakeStatusForm({
  id,
  currentStatus,
}: {
  id: string;
  currentStatus: IntakeStatus;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<IntakeStatus>(currentStatus);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/intakes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!response.ok || !data?.ok) {
        setMessage(data?.error || "Update failed");
        return;
      }
      setMessage("Status updated.");
      router.refresh();
    } catch {
      setMessage("Update failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <label htmlFor="intake-status" className="text-sm font-medium text-navy">
          Status
        </label>
        <select
          id="intake-status"
          className="mt-1.5 block rounded-sm border border-sand-dark bg-cream px-3 py-2 text-sm text-navy"
          value={status}
          onChange={(e) => setStatus(e.target.value as IntakeStatus)}
        >
          {INTAKE_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        onClick={() => void save()}
        disabled={busy}
        className="rounded-sm bg-navy px-4 py-2 text-sm font-semibold text-cream disabled:opacity-60"
      >
        {busy ? "Saving…" : "Update status"}
      </button>
      {message ? <p className="text-sm text-navy/70">{message}</p> : null}
    </div>
  );
}
