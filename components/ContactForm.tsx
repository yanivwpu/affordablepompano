"use client";

import { CONTACT_EMAIL, MAILTO_COMPLETION_HINT } from "@/lib/navigation";
import { FormEvent, useState } from "react";

const subjectLabels: Record<string, string> = {
  general: "General Question",
  "real-estate": "Real Estate",
  advertising: "Advertising / Sponsorship",
  restaurant: "Restaurant Listing",
  excursion: "Excursion Listing",
  business: "Local Business Listing",
};

export default function ContactForm() {
  const [mailtoOpened, setMailtoOpened] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const subjectLabel = subjectLabels[form.subject] ?? form.subject;
    const subject = encodeURIComponent(
      `Contact Form — ${subjectLabel} — ${form.name}`,
    );
    const body = encodeURIComponent(
      [
        `Message from AffordablePompano.com (${subjectLabel})`,
        "",
        `Name: ${form.name}`,
        `Reply email: ${form.email}`,
        `Subject: ${subjectLabel}`,
        "",
        "Message:",
        form.message,
        "",
        `Page URL: ${typeof window !== "undefined" ? window.location.href : ""}`,
      ].join("\n"),
    );

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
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
            {MAILTO_COMPLETION_HINT} Your inquiry is not delivered until you
            press Send in your email application.
          </p>
          <p className="mt-2 text-xs text-navy/55">
            If nothing opened, email us directly at{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-medium text-teal hover:text-teal-light"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block text-sm font-medium text-navy">
              Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
              placeholder="Your name"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-sm font-medium text-navy">
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
              placeholder="you@email.com"
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-subject" className="block text-sm font-medium text-navy">
            Subject
          </label>
          <select
            id="contact-subject"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className={inputClass}
          >
            <option value="">What can we help with?</option>
            <option value="general">General Question</option>
            <option value="real-estate">Real Estate</option>
            <option value="advertising">Advertising / Sponsorship</option>
            <option value="restaurant">Restaurant Listing</option>
            <option value="excursion">Excursion Listing</option>
            <option value="business">Local Business Listing</option>
          </select>
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-sm font-medium text-navy">
            Message
          </label>
          <textarea
            id="contact-message"
            rows={5}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className={inputClass}
            placeholder="How can we help?"
          />
        </div>

        <p className="text-xs leading-relaxed text-navy/55">
          Submitting opens your email application with a message addressed to{" "}
          {CONTACT_EMAIL}. You still need to press Send to complete your inquiry.
        </p>

        <button
          type="submit"
          className="w-full rounded-sm bg-coral px-6 py-3.5 text-sm font-semibold tracking-wide text-cream transition-colors hover:bg-coral-light sm:w-auto"
        >
          Open Email to Send
        </button>

        <p className="text-xs text-navy/50">
          Prefer to email us yourself?{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-medium text-teal hover:text-teal-light"
          >
            {CONTACT_EMAIL}
          </a>
        </p>
      </form>
    </div>
  );
}
