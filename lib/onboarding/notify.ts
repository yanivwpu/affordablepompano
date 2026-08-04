import { Resend } from "resend";
import { fillDirectoryCopy } from "@/lib/directories/copy";
import type { DirectoryConfig } from "@/lib/directories/types";
import { escapeHtml, formatMultilineHtml } from "@/lib/inquiries/escape";
import type { OnboardingRecord } from "@/lib/onboarding/types";
import { SITE_URL } from "@/lib/seo";

const DEFAULT_FROM = "Affordable Pompano <forms@affordablepompano.com>";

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

function mediaLinks(record: OnboardingRecord): string {
  const links: string[] = [];
  const push = (label: string, url?: string | null) => {
    if (url) links.push(`${label}: ${url}`);
  };
  push("Logo", record.media.logo?.url);
  push("Cover", record.media.cover?.url);
  push("Owner photo", record.media.ownerPhoto?.url);
  push("Promo", record.media.promoImage?.url);
  record.media.gallery.forEach((item, i) => push(`Gallery ${i + 1}`, item.url));
  push("Featured image", record.packageDetails.featuredImage?.url);
  push("Homepage image", record.packageDetails.homepageImage?.url);
  push("Realtor headshot", record.packageDetails.realtorHeadshot?.url);
  push("Newsletter image", record.packageDetails.newsletterImage?.url);
  return links.length ? links.join("\n") : "(none)";
}

export async function sendOnboardingNotifications(options: {
  record: OnboardingRecord;
  directory: DirectoryConfig;
}): Promise<{ internalOk: boolean; customerOk: boolean }> {
  const { record, directory } = options;
  const from =
    process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM;
  const to =
    process.env.CONTACT_RECIPIENT_EMAIL?.trim() ||
    directory.contactEmail;
  const resend = new Resend(requireApiKey());
  const reviewUrl = `${SITE_URL}/admin/business-onboarding/${record.id}`;
  const specialties = [
    ...record.category.specialtyTitles,
    record.category.otherText ? `Other: ${record.category.otherText}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  let internalOk = false;
  let customerOk = false;

  const internalSubject = fillDirectoryCopy(
    directory.copy.internalEmailSubjectTemplate,
    {
      brandName: directory.brandName,
      businessName: record.business.name,
    },
  );
  const internalText = [
    "New business onboarding submission",
    "",
    `Reference: ${record.submissionReference}`,
    `Directory: ${directory.brandName}`,
    `Package: ${record.packageLabel}`,
    `Business: ${record.business.name}`,
    `Contact: ${record.contact.name}`,
    `Email: ${record.contact.email}`,
    `Phone: ${record.contact.phone}`,
    `Category: ${record.category.primaryCategoryTitle}`,
    `Specialties: ${specialties || "(none)"}`,
    `Status: ${record.status}`,
    `Submitted: ${record.submittedAt ?? ""}`,
    `Review: ${reviewUrl}`,
    "",
    "Uploaded files:",
    mediaLinks(record),
  ].join("\n");

  const internalHtml = `
    <h2 style="font-family:Georgia,serif;color:#1b3a4b;">New business onboarding</h2>
    <table style="font-family:system-ui,sans-serif;font-size:14px;border-collapse:collapse;">
      ${row("Reference", escapeHtml(record.submissionReference))}
      ${row("Directory", escapeHtml(directory.brandName))}
      ${row("Package", escapeHtml(record.packageLabel))}
      ${row("Business", escapeHtml(record.business.name))}
      ${row("Contact", escapeHtml(record.contact.name))}
      ${row("Email", escapeHtml(record.contact.email))}
      ${row("Phone", escapeHtml(record.contact.phone))}
      ${row("Category", escapeHtml(record.category.primaryCategoryTitle))}
      ${row("Specialties", escapeHtml(specialties || "(none)"))}
      ${row("Status", escapeHtml(record.status))}
      ${row("Review", `<a href="${escapeHtml(reviewUrl)}">${escapeHtml(reviewUrl)}</a>`)}
      ${row("Uploads", formatMultilineHtml(mediaLinks(record)))}
      ${row("Submitted", escapeHtml(record.submittedAt ?? ""))}
    </table>
  `;

  try {
    const result = await resend.emails.send({
      from,
      to: [to],
      replyTo: record.contact.email,
      subject: internalSubject,
      html: internalHtml,
      text: internalText,
    });
    if (result.error) throw new Error("Resend internal failed");
    internalOk = true;
  } catch (error) {
    console.error("[onboarding] internal notification failed", {
      id: record.id,
      reference: record.submissionReference,
      error: error instanceof Error ? error.message : "unknown",
    });
  }

  try {
    const customerSubject = fillDirectoryCopy(
      directory.copy.customerEmailSubjectTemplate,
      { brandName: directory.brandName },
    );
    const body = directory.copy.customerEmailBody;
    const customerText = [
      body,
      "",
      `Reference: ${record.submissionReference}`,
      `Business: ${record.business.name}`,
      `Package: ${record.packageLabel}`,
    ].join("\n");
    const customerHtml = `
      <p style="font-family:system-ui,sans-serif;color:#1b3a4b;font-size:15px;line-height:1.6;">
        ${escapeHtml(body)}
      </p>
      <p style="font-family:system-ui,sans-serif;color:#1b3a4b;font-size:14px;">
        Reference: <strong>${escapeHtml(record.submissionReference)}</strong><br/>
        Business: ${escapeHtml(record.business.name)}<br/>
        Package: ${escapeHtml(record.packageLabel)}
      </p>
    `;
    const result = await resend.emails.send({
      from,
      to: [record.contact.email],
      subject: customerSubject,
      html: customerHtml,
      text: customerText,
    });
    if (result.error) throw new Error("Resend customer failed");
    customerOk = true;
  } catch (error) {
    console.error("[onboarding] customer confirmation failed", {
      id: record.id,
      reference: record.submissionReference,
      error: error instanceof Error ? error.message : "unknown",
    });
  }

  if (!internalOk && !customerOk) {
    throw new Error("All onboarding notification emails failed");
  }

  return { internalOk, customerOk };
}
