import { Resend } from "resend";
import { escapeHtml, formatMultilineHtml } from "@/lib/inquiries/escape";
import type { BusinessIntakeRecord } from "@/lib/intake/types";
import { SITE_URL } from "@/lib/seo";

const DEFAULT_FROM = "Affordable Pompano <forms@affordablepompano.com>";
const DEFAULT_TO = "hello@affordablepompano.com";

function requireApiKey(): string {
  const value = process.env.RESEND_API_KEY?.trim();
  if (!value) throw new Error("Missing environment variable: RESEND_API_KEY");
  return value;
}

function row(label: string, value: string): string {
  return `<tr>
    <td style="padding:6px 12px 6px 0;vertical-align:top;font-weight:600;color:#1b3a4b;">${escapeHtml(label)}</td>
    <td style="padding:6px 0;vertical-align:top;color:#1b3a4b;">${value}</td>
  </tr>`;
}

function mediaLinks(record: BusinessIntakeRecord): string {
  const links: string[] = [];
  const push = (label: string, url?: string | null) => {
    if (url) links.push(`${label}: ${url}`);
  };
  push("Logo", record.media.logo?.url);
  push("Cover", record.media.cover?.url);
  push("Owner photo", record.media.ownerPhoto?.url);
  push("Promo image", record.media.promoImage?.url);
  record.media.gallery.forEach((item, index) =>
    push(`Gallery ${index + 1}`, item.url),
  );
  push("Homepage promo", record.packageExtras.homepagePromoImage?.url);
  push("Newsletter image", record.packageExtras.newsletterImage?.url);
  return links.length ? links.join("\n") : "(none)";
}

export async function sendBusinessIntakeNotification(
  record: BusinessIntakeRecord,
): Promise<void> {
  const from =
    process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM;
  const to =
    process.env.CONTACT_RECIPIENT_EMAIL?.trim() || DEFAULT_TO;
  const resend = new Resend(requireApiKey());
  const reviewUrl = `${SITE_URL}/admin/intakes/${record.id}`;
  const specialties = [
    ...record.category.specialtyTitles,
    record.category.specialtyOther
      ? `Other: ${record.category.specialtyOther}`
      : "",
  ]
    .filter(Boolean)
    .join(", ");

  const subject = `[Affordable Pompano] New Business Intake — ${record.business.name}`;
  const text = [
    "New business intake submission",
    "",
    `Package: ${record.packageLabel}`,
    `Contact name: ${record.contact.name}`,
    `Business name: ${record.business.name}`,
    `Email: ${record.contact.email}`,
    `Phone: ${record.contact.phone}`,
    `Category: ${record.category.primaryCategoryTitle}`,
    `Specialties: ${specialties || "(none)"}`,
    `Submission ID: ${record.id}`,
    `Review: ${reviewUrl}`,
    "",
    "Uploaded files:",
    mediaLinks(record),
    "",
    `Submitted at: ${record.submittedAt}`,
  ].join("\n");

  const html = `
    <h2 style="font-family:Georgia,serif;color:#1b3a4b;">New business intake</h2>
    <table style="font-family:system-ui,sans-serif;font-size:14px;border-collapse:collapse;">
      ${row("Package", escapeHtml(record.packageLabel))}
      ${row("Contact name", escapeHtml(record.contact.name))}
      ${row("Business name", escapeHtml(record.business.name))}
      ${row("Email", escapeHtml(record.contact.email))}
      ${row("Phone", escapeHtml(record.contact.phone))}
      ${row("Category", escapeHtml(record.category.primaryCategoryTitle))}
      ${row("Specialties", escapeHtml(specialties || "(none)"))}
      ${row("Submission ID", escapeHtml(record.id))}
      ${row("Review", `<a href="${escapeHtml(reviewUrl)}">${escapeHtml(reviewUrl)}</a>`)}
      ${row("Uploaded files", formatMultilineHtml(mediaLinks(record)))}
      ${row("Submitted at", escapeHtml(record.submittedAt))}
    </table>
  `;

  const result = await resend.emails.send({
    from,
    to: [to],
    replyTo: record.contact.email,
    subject,
    html,
    text,
  });

  if (result.error) {
    console.error("[business-intake] Resend delivery failed", {
      id: record.id,
      businessName: record.business.name,
      email: record.contact.email,
      resendError: result.error,
    });
    throw new Error("Resend delivery failed");
  }
}
