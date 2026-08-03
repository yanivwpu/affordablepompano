"use client";

import {
  advertisePackageOptions,
  getAdvertisePackageLabel,
  isValidAdvertisePackageId,
  resolvePackageId,
} from "@/lib/advertise";
import { HoneypotField, submitInquiry } from "@/lib/inquiries/client";
import { INQUIRY_ERROR_MESSAGE } from "@/lib/inquiries/types";
import { FormEvent, useEffect, useState } from "react";

const emptyForm = {
  name: "",
  business: "",
  email: "",
  package: "",
  message: "",
  website: "",
};

export default function AdvertiseContactForm() {
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle",
  );
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pkg = params.get("package");
    if (pkg && isValidAdvertisePackageId(pkg)) {
      setForm((prev) => ({ ...prev, package: resolvePackageId(pkg) }));
    }
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    setStatus("submitting");
    setFeedback("");

    const packageLabel =
      form.package === "custom"
        ? "Custom partnership"
        : form.package
          ? getAdvertisePackageLabel(form.package)
          : "Not specified";

    const result = await submitInquiry({
      type: "advertise",
      name: form.name,
      businessName: form.business,
      email: form.email,
      package: packageLabel,
      message: form.message,
      pageUrl: typeof window !== "undefined" ? window.location.href : "",
      website: form.website,
    });

    if (!result.ok) {
      setStatus("error");
      setFeedback(result.error || INQUIRY_ERROR_MESSAGE);
      return;
    }

    setForm(emptyForm);
    setStatus("success");
    setFeedback(result.message);
  }

  const inputClass =
    "mt-1.5 w-full rounded-sm border border-sand-dark bg-cream px-4 py-3 text-sm text-navy focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal";
  const submitting = status === "submitting";

  return (
    <div className="space-y-5">
      {status === "success" && feedback && (
        <div
          role="status"
          className="rounded-sm border border-teal/30 bg-teal/10 px-5 py-4"
        >
          <p className="text-sm leading-relaxed text-navy/80">{feedback}</p>
        </div>
      )}

      {status === "error" && feedback && (
        <div
          role="alert"
          className="rounded-sm border border-coral/30 bg-coral/10 px-5 py-4"
        >
          <p className="text-sm leading-relaxed text-navy/80">{feedback}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative space-y-5">
        <HoneypotField
          id="advertise-website"
          value={form.website}
          onChange={(website) => setForm({ ...form, website })}
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-navy">
              Your name
            </label>
            <input
              id="name"
              type="text"
              required
              disabled={submitting}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
              placeholder="Jane Smith"
            />
          </div>
          <div>
            <label
              htmlFor="business"
              className="block text-sm font-medium text-navy"
            >
              Business name
            </label>
            <input
              id="business"
              type="text"
              required
              disabled={submitting}
              value={form.business}
              onChange={(e) => setForm({ ...form, business: e.target.value })}
              className={inputClass}
              placeholder="Your Pompano business"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-navy">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            disabled={submitting}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputClass}
            placeholder="you@yourbusiness.com"
          />
        </div>

        <div>
          <label
            htmlFor="package"
            className="block text-sm font-medium text-navy"
          >
            Package you&apos;re interested in
          </label>
          <select
            id="package"
            required
            disabled={submitting}
            value={form.package}
            onChange={(e) => setForm({ ...form, package: e.target.value })}
            className={inputClass}
          >
            <option value="">Select a package</option>
            {advertisePackageOptions.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.label}
              </option>
            ))}
            <option value="custom">Custom partnership</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="message"
            className="block text-sm font-medium text-navy"
          >
            Tell us about your business
          </label>
          <textarea
            id="message"
            rows={4}
            disabled={submitting}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className={inputClass}
            placeholder="What would you like to promote? Any questions about placement or timing?"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center rounded-sm bg-coral px-6 py-3.5 text-sm font-bold tracking-wide text-cream shadow-sm transition-colors hover:bg-coral-light disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {submitting ? "Sending..." : "Apply for Listing"}
        </button>
      </form>
    </div>
  );
}
