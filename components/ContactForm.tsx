"use client";

import { HoneypotField, submitInquiry } from "@/lib/inquiries/client";
import { INQUIRY_ERROR_MESSAGE } from "@/lib/inquiries/types";
import { FormEvent, useState } from "react";

const subjectLabels: Record<string, string> = {
  general: "General Question",
  "real-estate": "Real Estate",
  advertising: "Advertising / Sponsorship",
  restaurant: "Restaurant Listing",
  excursion: "Excursion Listing",
  business: "Local Business Listing",
};

const emptyForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

export default function ContactForm() {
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

    const subjectLabel = subjectLabels[form.subject] ?? form.subject;
    const result = await submitInquiry({
      type: "contact",
      name: form.name,
      email: form.email,
      subject: subjectLabel,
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
          id="contact-website"
          value={form.website}
          onChange={(website) => setForm({ ...form, website })}
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block text-sm font-medium text-navy">
              Name
            </label>
            <input
              id="contact-name"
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
            <label htmlFor="contact-email" className="block text-sm font-medium text-navy">
              Email
            </label>
            <input
              id="contact-email"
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
          <label htmlFor="contact-subject" className="block text-sm font-medium text-navy">
            Subject
          </label>
          <select
            id="contact-subject"
            required
            disabled={submitting}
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
            disabled={submitting}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className={inputClass}
            placeholder="How can we help?"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-sm bg-coral px-6 py-3.5 text-sm font-semibold tracking-wide text-cream transition-colors hover:bg-coral-light disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {submitting ? "Sending..." : "Send Message"}
        </button>
      </form>
    </div>
  );
}
