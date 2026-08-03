"use client";

import { REALTOR_PHONE } from "@/lib/images";
import { CONTACT_EMAIL, MAILTO_COMPLETION_HINT } from "@/lib/navigation";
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
    submitLabel: "Open Email for Alerts",
    leadType: "Property alerts",
  },
  showing: {
    title: "Schedule a Showing",
    description:
      "Tell us what you're looking for and we'll help set up a walk-through.",
    submitLabel: "Open Email to Request Showing",
    leadType: "Schedule a showing",
  },
  contact: {
    title: "Contact a Realtor",
    description:
      "Questions about buying, renting, or selling in Pompano? Reach out and we'll help.",
    submitLabel: "Open Email to Send Message",
    leadType: "Contact a Realtor",
  },
};

const interestLabels: Record<string, string> = {
  buy: "Buying a home",
  "long-term": "Long-term rental",
  vacation: "Vacation rental",
  sell: "Selling my home",
};

export default function HomesLeadForm({ type }: { type: FormType }) {
  const [mailtoOpened, setMailtoOpened] = useState(false);
  const config = formConfig[type];
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    lookingFor: "",
    budget: "",
    preferredDate: "",
    property: "",
    interest: "",
    message: "",
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const pageUrl =
      typeof window !== "undefined" ? window.location.href : "/homes";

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
      detailLines.push(`Preferred date: ${form.preferredDate || "(not specified)"}`);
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

    const subject = encodeURIComponent(
      `Homes Inquiry — ${config.leadType} — ${form.name}`,
    );
    const body = encodeURIComponent(
      [
        "Homes lead from AffordablePompano.com",
        "",
        `Lead type: ${config.leadType}`,
        `Name: ${form.name}`,
        `Email: ${form.email}`,
        `Phone: ${form.phone.trim() || "(not provided)"}`,
        ...detailLines,
        "",
        "Additional details:",
        form.message.trim() || "(none)",
        "",
        `Page URL: ${pageUrl}`,
      ].join("\n"),
    );

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setMailtoOpened(true);
  }

  const inputClass =
    "mt-1.5 w-full rounded-sm border border-sand-dark bg-cream px-4 py-3 text-sm text-navy focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal";

  return (
    <div>
      <h3 className="font-display text-2xl font-medium text-navy">
        {config.title}
      </h3>
      <p className="mt-2 text-sm text-navy/70">{config.description}</p>

      {mailtoOpened && (
        <div
          role="status"
          className="mt-5 rounded-sm border border-teal/30 bg-teal/10 px-5 py-4"
        >
          <p className="font-display text-lg text-navy">
            Your email app should open next
          </p>
          <p className="mt-2 text-sm leading-relaxed text-navy/75">
            {MAILTO_COMPLETION_HINT}
          </p>
          <p className="mt-2 text-xs text-navy/55">
            If nothing opened, email{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-medium text-teal hover:text-teal-light"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            directly.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${type}-name`} className="block text-sm font-medium text-navy">
              Name
            </label>
            <input
              id={`${type}-name`}
              type="text"
              required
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
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
              placeholder="you@email.com"
            />
          </div>
        </div>

        {(type === "showing" || type === "contact" || type === "alerts") && (
          <div>
            <label htmlFor={`${type}-phone`} className="block text-sm font-medium text-navy">
              Phone{type === "showing" ? "" : " (optional)"}
            </label>
            <input
              id={`${type}-phone`}
              type="tel"
              required={type === "showing"}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputClass}
              placeholder={REALTOR_PHONE}
            />
          </div>
        )}

        {type === "alerts" && (
          <>
            <div>
              <label htmlFor="alerts-type" className="block text-sm font-medium text-navy">
                Looking for
              </label>
              <select
                id="alerts-type"
                required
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

        <p className="text-xs leading-relaxed text-navy/55">
          {MAILTO_COMPLETION_HINT}
        </p>

        <button
          type="submit"
          className="w-full rounded-sm bg-coral px-6 py-3.5 text-sm font-semibold tracking-wide text-cream transition-colors hover:bg-coral-light sm:w-auto"
        >
          {config.submitLabel}
        </button>
      </form>
    </div>
  );
}
