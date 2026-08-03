"use client";

import { REALTOR_PHONE } from "@/lib/images";
import { HoneypotField, submitInquiry } from "@/lib/inquiries/client";
import { INQUIRY_ERROR_MESSAGE } from "@/lib/inquiries/types";
import { FormEvent, useState } from "react";

type FormType = "alerts" | "showing" | "contact";

const formConfig: Record<
  FormType,
  { title: string; description: string; submitLabel: string; leadType: string }
> = {
  alerts: {
    title: "Get Property Alerts",
    description:
      "New listings, price drops, and off-market deals — we'll follow up by email.",
    submitLabel: "Request Information",
    leadType: "Property alerts",
  },
  showing: {
    title: "Schedule a Showing",
    description:
      "Tell us what you're looking for and we'll help set up a walk-through.",
    submitLabel: "Request Information",
    leadType: "Schedule a showing",
  },
  contact: {
    title: "Contact a Realtor",
    description:
      "Questions about buying, renting, or selling in Pompano? Reach out and we'll help.",
    submitLabel: "Request Information",
    leadType: "Contact a Realtor",
  },
};

const interestLabels: Record<string, string> = {
  buy: "Buying a home",
  "long-term": "Long-term rental",
  vacation: "Vacation rental",
  sell: "Selling my home",
};

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  lookingFor: "",
  budget: "",
  preferredDate: "",
  property: "",
  interest: "",
  message: "",
  website: "",
};

export default function HomesLeadForm({ type }: { type: FormType }) {
  const config = formConfig[type];
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle",
  );
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    setStatus("submitting");
    setFeedback("");

    const detailLines: string[] = [];
    if (type === "alerts") {
      detailLines.push(
        `Looking for: ${
          interestLabels[form.lookingFor] ||
          form.lookingFor ||
          "(not specified)"
        }`,
      );
      detailLines.push(`Budget range: ${form.budget.trim() || "(not specified)"}`);
    }
    if (type === "showing") {
      detailLines.push(
        `Preferred date: ${form.preferredDate || "(not specified)"}`,
      );
      detailLines.push(
        `Property or area of interest: ${form.property.trim() || "(not specified)"}`,
      );
    }
    if (type === "contact") {
      detailLines.push(
        `Interested in: ${
          interestLabels[form.interest] || form.interest || "(not specified)"
        }`,
      );
    }
    if (form.message.trim()) {
      detailLines.push("", "Additional notes:", form.message.trim());
    }

    const result = await submitInquiry({
      type: "homes-lead",
      leadType: config.leadType,
      name: form.name,
      email: form.email,
      phone: form.phone,
      details: detailLines.join("\n"),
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
    <div>
      <h3 className="font-display text-2xl font-medium text-navy">
        {config.title}
      </h3>
      <p className="mt-2 text-sm text-navy/70">{config.description}</p>

      {status === "success" && feedback && (
        <div
          role="status"
          className="mt-5 rounded-sm border border-teal/30 bg-teal/10 px-5 py-4"
        >
          <p className="text-sm leading-relaxed text-navy/80">{feedback}</p>
        </div>
      )}

      {status === "error" && feedback && (
        <div
          role="alert"
          className="mt-5 rounded-sm border border-coral/30 bg-coral/10 px-5 py-4"
        >
          <p className="text-sm leading-relaxed text-navy/80">{feedback}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative mt-6 space-y-4">
        <HoneypotField
          id={`homes-${type}-website`}
          value={form.website}
          onChange={(website) => setForm({ ...form, website })}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${type}-name`} className="block text-sm font-medium text-navy">
              Name
            </label>
            <input
              id={`${type}-name`}
              type="text"
              required
              disabled={submitting}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
              placeholder="Your name"
            />
          </div>
          <div>
            <label htmlFor={`${type}-email`} className="block text-sm font-medium text-navy">
              Email
            </label>
            <input
              id={`${type}-email`}
              type="email"
              required
              disabled={submitting}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
              placeholder="you@email.com"
            />
          </div>
        </div>

        <div>
          <label htmlFor={`${type}-phone`} className="block text-sm font-medium text-navy">
            Phone{type === "showing" ? "" : " (optional)"}
          </label>
          <input
            id={`${type}-phone`}
            type="tel"
            required={type === "showing"}
            disabled={submitting}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={inputClass}
            placeholder={REALTOR_PHONE}
          />
        </div>

        {type === "alerts" && (
          <>
            <div>
              <label htmlFor="alerts-type" className="block text-sm font-medium text-navy">
                Looking for
              </label>
              <select
                id="alerts-type"
                required
                disabled={submitting}
                value={form.lookingFor}
                onChange={(e) => setForm({ ...form, lookingFor: e.target.value })}
                className={inputClass}
              >
                <option value="">Select type</option>
                <option value="buy">Buy a home</option>
                <option value="long-term">Long-term rental</option>
                <option value="vacation">Vacation rental</option>
              </select>
            </div>
            <div>
              <label htmlFor="alerts-budget" className="block text-sm font-medium text-navy">
                Budget range
              </label>
              <input
                id="alerts-budget"
                type="text"
                disabled={submitting}
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className={inputClass}
                placeholder="e.g. $250k–$400k or $2,000/mo"
              />
            </div>
          </>
        )}

        {type === "showing" && (
          <>
            <div>
              <label htmlFor="showing-date" className="block text-sm font-medium text-navy">
                Preferred date
              </label>
              <input
                id="showing-date"
                type="date"
                disabled={submitting}
                value={form.preferredDate}
                onChange={(e) =>
                  setForm({ ...form, preferredDate: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="showing-property" className="block text-sm font-medium text-navy">
                Property or area of interest
              </label>
              <input
                id="showing-property"
                type="text"
                disabled={submitting}
                value={form.property}
                onChange={(e) => setForm({ ...form, property: e.target.value })}
                className={inputClass}
                placeholder="Address, neighborhood, or listing link"
              />
            </div>
          </>
        )}

        {type === "contact" && (
          <div>
            <label htmlFor="contact-interest" className="block text-sm font-medium text-navy">
              I&apos;m interested in
            </label>
            <select
              id="contact-interest"
              required
              disabled={submitting}
              value={form.interest}
              onChange={(e) => setForm({ ...form, interest: e.target.value })}
              className={inputClass}
            >
              <option value="">Select one</option>
              <option value="buy">Buying a home</option>
              <option value="long-term">Long-term rental</option>
              <option value="vacation">Vacation rental</option>
              <option value="sell">Selling my home</option>
            </select>
          </div>
        )}

        <div>
          <label htmlFor={`${type}-message`} className="block text-sm font-medium text-navy">
            {type === "contact" ? "How can we help?" : "Anything else?"}
          </label>
          <textarea
            id={`${type}-message`}
            rows={3}
            disabled={submitting}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className={inputClass}
            placeholder={
              type === "showing"
                ? "Best times to visit, must-haves, etc."
                : "Tell us what you're looking for..."
            }
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-sm bg-coral px-6 py-3.5 text-sm font-semibold tracking-wide text-cream transition-colors hover:bg-coral-light disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {submitting ? "Sending..." : config.submitLabel}
        </button>
      </form>
    </div>
  );
}
