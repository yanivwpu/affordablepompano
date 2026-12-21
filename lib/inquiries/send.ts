import { Resend } from "resend";
import { escapeHtml, formatMultilineHtml } from "./escape";
import type { InquiryPayload } from "./types";

const DEFAULT_FROM = "Affordable Pompano <forms@affordablepompano.com>";
const DEFAULT_TO = "hello@affordablepompano.com";

type InquiryDeliveryFailure =
  | "missing_configuration"
  | "provider_rejected"
  | "provider_exception";

export class InquiryDeliveryError extends Error {
  constructor(readonly category: InquiryDeliveryFailure) {
    super(category);
    this.name = "InquiryDeliveryError";
  }
}

function requireApiKey(): string {
  const value = process.env.RESEND_API_KEY?.trim();
  if (!value) {
    throw new InquiryDeliveryError("missing_configuration");
  }
  return value;
}

function resolveFrom(): string {
  return process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM;
}

function resolveTo(): string {
  return process.env.CONTACT_RECIPIENT_EMAIL?.trim() || DEFAULT_TO;
}

function submissionTimestamp(): string {
  return new Date().toISOString();
}

function row(label: string, value: string): string {
  return `<tr>
    <td style="padding:6px 12px 6px 0;vertical-align:top;font-weight:600;color:#1b3a4b;">${escapeHtml(label)}</td>
    <td style="padding:6px 0;vertical-align:top;color:#1b3a4b;">${value}</td>
  </tr>`;
}

function buildEmail(payload: InquiryPayload): {
  subject: string;
  html: string;
  text: string;
} {
  const submittedAt = submissionTimestamp();

  if (payload.type === "contact") {
    const subject = `Contact Form — ${payload.subject} — ${payload.name}`;
    const text = [
      "New contact form submission",
      "",
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      `Subject: ${payload.subject}`,
      "",
      "Message:",
      payload.message,
      "",
      `Page URL: ${payload.pageUrl || "(not provided)"}`,
      `Submitted at: ${submittedAt}`,
    ].join("\n");

    const html = `
      <h2 style="font-family:Georgia,serif;color:#1b3a4b;">New contact form submission</h2>
      <table style="font-family:system-ui,sans-serif;font-size:14px;border-collapse:collapse;">
        ${row("Name", escapeHtml(payload.name))}
        ${row("Email", escapeHtml(payload.email))}
        ${row("Subject", escapeHtml(payload.subject))}
        ${row("Message", formatMultilineHtml(payload.message))}
        ${row("Page URL", escapeHtml(payload.pageUrl || "(not provided)"))}
        ${row("Submitted at", escapeHtml(submittedAt))}
      </table>
    `;

    return { subject, html, text };
  }

  if (payload.type === "advertise") {
    const subject = `Listing Inquiry — ${payload.businessName || payload.name}`;
    const text = [
      "New advertise / listing inquiry",
      "",
      `Name: ${payload.name}`,
      `Business name: ${payload.businessName}`,
      `Email: ${payload.email}`,
      `Selected package: ${payload.package}`,
      "",
      "Business details:",
      payload.message || "(none)",
      "",
      `Page URL: ${payload.pageUrl || "(not provided)"}`,
      `Submitted at: ${submittedAt}`,
    ].join("\n");

    const html = `
      <h2 style="font-family:Georgia,serif;color:#1b3a4b;">New listing / feature inquiry</h2>
      <table style="font-family:system-ui,sans-serif;font-size:14px;border-collapse:collapse;">
        ${row("Name", escapeHtml(payload.name))}
        ${row("Business name", escapeHtml(payload.businessName))}
        ${row("Email", escapeHtml(payload.email))}
        ${row("Selected package", escapeHtml(payload.package))}
        ${row("Business details", formatMultilineHtml(payload.message || "(none)"))}
        ${row("Page URL", escapeHtml(payload.pageUrl || "(not provided)"))}
        ${row("Submitted at", escapeHtml(submittedAt))}
      </table>
    `;

    return { subject, html, text };
  }

  const subject = `Homes Inquiry — ${payload.leadType} — ${payload.name}`;
  const text = [
    "New homes lead",
    "",
    `Inquiry type: ${payload.leadType}`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone || "(not provided)"}`,
    "",
    "Property/search details:",
    payload.details || "(none)",
    "",
    `Current page URL: ${payload.pageUrl || "(not provided)"}`,
    `Submitted at: ${submittedAt}`,
  ].join("\n");

  const html = `
    <h2 style="font-family:Georgia,serif;color:#1b3a4b;">New homes lead</h2>
    <table style="font-family:system-ui,sans-serif;font-size:14px;border-collapse:collapse;">
      ${row("Inquiry type", escapeHtml(payload.leadType))}
      ${row("Name", escapeHtml(payload.name))}
      ${row("Email", escapeHtml(payload.email))}
      ${row("Phone", escapeHtml(payload.phone || "(not provided)"))}
      ${row("Property/search details", formatMultilineHtml(payload.details || "(none)"))}
      ${row("Current page URL", escapeHtml(payload.pageUrl || "(not provided)"))}
      ${row("Submitted at", escapeHtml(submittedAt))}
    </table>
  `;

  return { subject, html, text };
}

export async function sendInquiryEmail(payload: InquiryPayload): Promise<void> {
  const apiKey = requireApiKey();
  const from = resolveFrom();
  const to = resolveTo();

  const resend = new Resend(apiKey);
  const { subject, html, text } = buildEmail(payload);

  let result;
  try {
    result = await resend.emails.send({
      from,
      to: [to],
      replyTo: payload.email,
      subject,
      html,
      text,
    });
  } catch {
    throw new InquiryDeliveryError("provider_exception");
  }

  if (result.error) {
    throw new InquiryDeliveryError("provider_rejected");
  }
}
