"use client";

import {
  advertisePackageOptions,
  getAdvertisePackageLabel,
  isValidAdvertisePackageId,
  resolvePackageId,
  SPONSORSHIP_INQUIRY_EMAIL,
} from "@/lib/advertise";
import { MAILTO_COMPLETION_HINT } from "@/lib/navigation";
import { FormEvent, useEffect, useState } from "react";

export default function AdvertiseContactForm() {
  const [mailtoOpened, setMailtoOpened] = useState(false);
  const [form, setForm] = useState({
    name: "",
    business: "",
    email: "",
    package: "",
    message: "",
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pkg = params.get("package");
    if (pkg && isValidAdvertisePackageId(pkg)) {
      setForm((prev) => ({ ...prev, package: resolvePackageId(pkg) }));
    }
  }, []);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const packageLabel =
      form.package === "custom"
        ? "Custom partnership"
        : form.package
          ? getAdvertisePackageLabel(form.package)
          : "Not specified";

    const subject = encodeURIComponent(
      `Listing Inquiry — ${form.business || form.name}`,
    );
    const body = encodeURIComponent(
      [
        "Listing inquiry from AffordablePompano.com",
        "",
        `Name: ${form.name}`,
        `Business name: ${form.business}`,
        `Email: ${form.email}`,
        `Selected package: ${packageLabel}`,
        "",
        "Business details / message:",
        form.message.trim() || "(none)",
        "",
        `Page URL: ${typeof window !== "undefined" ? window.location.href : ""}`,
      ].join("\n"),
    );

    window.location.href = `mailto:${SPONSORSHIP_INQUIRY_EMAIL}?subject=${subject}&body=${body}`;
    setMailtoOpened(true);
  }

  const inputClass =
    "mt-1.5 w-full rounded-sm border border-sand-dark bg-cream px-4 py-3 text-sm text-navy focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal";

  return (
    <div className="space-y-5">
      {mailtoOpened && (
        <div
          role="status"
          className="rounded-sm border border-teal/30 bg-teal/10 px-5 py-4"
        >
          <p className="font-display text-lg text-navy">
            Your email app should open next
          </p>
          <p className="mt-2 text-sm leading-relaxed text-navy/75">
            {MAILTO_COMPLETION_HINT} Your listing inquiry is not delivered until
            you press Send in your email application.
          </p>
          <p className="mt-2 text-xs text-navy/55">
            If nothing opened, email{" "}
            <a
              href={`mailto:${SPONSORSHIP_INQUIRY_EMAIL}`}
              className="font-medium text-teal hover:text-teal-light"
            >
              {SPONSORSHIP_INQUIRY_EMAIL}
            </a>{" "}
            directly.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-navy">
              Your name
            </label>
            <input
              id="name"
              type="text"
              required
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
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className={inputClass}
            placeholder="What would you like to promote? Any questions about placement or timing?"
          />
        </div>

        <p className="text-xs leading-relaxed text-navy/55">
          Submitting opens your email application with a message addressed to{" "}
          {SPONSORSHIP_INQUIRY_EMAIL}. You still need to press Send to complete
          your inquiry.
        </p>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center rounded-sm bg-coral px-6 py-3.5 text-sm font-bold tracking-wide text-cream shadow-sm transition-colors hover:bg-coral-light sm:w-auto"
        >
          Open Email to Apply
        </button>

        <p className="text-xs text-navy/50">
          Inquiries go to{" "}
          <a
            href={`mailto:${SPONSORSHIP_INQUIRY_EMAIL}`}
            className="font-medium text-teal hover:text-teal-light"
          >
            {SPONSORSHIP_INQUIRY_EMAIL}
          </a>
        </p>
      </form>
    </div>
  );
}
