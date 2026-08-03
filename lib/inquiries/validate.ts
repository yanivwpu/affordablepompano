import {
  FIELD_LIMITS,
  INQUIRY_FORM_TYPES,
  type AdvertiseInquiryPayload,
  type ContactInquiryPayload,
  type HomesLeadInquiryPayload,
  type InquiryFormType,
  type InquiryPayload,
} from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(
  data: Record<string, unknown>,
  key: string,
  max: number,
  required = true,
): string | { error: string } {
  const raw = data[key];
  if (raw == null) {
    return required ? { error: `Missing field: ${key}` } : "";
  }
  if (typeof raw !== "string") {
    return { error: `Invalid field: ${key}` };
  }
  const trimmed = raw.trim();
  if (required && !trimmed) {
    return { error: `Missing field: ${key}` };
  }
  if (trimmed.length > max) {
    return { error: `Field too long: ${key}` };
  }
  return trimmed;
}

export function isInquiryFormType(value: unknown): value is InquiryFormType {
  return (
    typeof value === "string" &&
    (INQUIRY_FORM_TYPES as readonly string[]).includes(value)
  );
}

export type InquiryValidationResult =
  | { ok: true; payload: InquiryPayload; honeypotTriggered: boolean }
  | { ok: false; error: string };

export function validateInquiryPayload(
  body: unknown,
): InquiryValidationResult {
  const data = asRecord(body);
  if (!data) {
    return { ok: false, error: "Invalid request body." };
  }

  if (!isInquiryFormType(data.type)) {
    return { ok: false, error: "Unsupported form type." };
  }

  const website = readString(data, "website", FIELD_LIMITS.website, false);
  if (typeof website !== "string") return { ok: false, error: website.error };
  const honeypotTriggered = website.length > 0;

  const name = readString(data, "name", FIELD_LIMITS.name);
  if (typeof name !== "string") return { ok: false, error: name.error };

  const email = readString(data, "email", FIELD_LIMITS.email);
  if (typeof email !== "string") return { ok: false, error: email.error };
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "Invalid email address." };
  }

  const pageUrl = readString(data, "pageUrl", FIELD_LIMITS.pageUrl, false);
  if (typeof pageUrl !== "string") return { ok: false, error: pageUrl.error };

  if (data.type === "contact") {
    const subject = readString(data, "subject", FIELD_LIMITS.subject);
    if (typeof subject !== "string") return { ok: false, error: subject.error };
    const message = readString(data, "message", FIELD_LIMITS.message);
    if (typeof message !== "string") return { ok: false, error: message.error };

    const payload: ContactInquiryPayload = {
      type: "contact",
      name,
      email,
      subject,
      message,
      pageUrl,
      website,
    };
    return { ok: true, payload, honeypotTriggered };
  }

  if (data.type === "advertise") {
    const businessName = readString(
      data,
      "businessName",
      FIELD_LIMITS.businessName,
    );
    if (typeof businessName !== "string") {
      return { ok: false, error: businessName.error };
    }
    const packageName = readString(data, "package", FIELD_LIMITS.package);
    if (typeof packageName !== "string") {
      return { ok: false, error: packageName.error };
    }
    const message = readString(data, "message", FIELD_LIMITS.message, false);
    if (typeof message !== "string") return { ok: false, error: message.error };

    const payload: AdvertiseInquiryPayload = {
      type: "advertise",
      name,
      businessName,
      email,
      package: packageName,
      message,
      pageUrl,
      website,
    };
    return { ok: true, payload, honeypotTriggered };
  }

  const leadType = readString(data, "leadType", FIELD_LIMITS.leadType);
  if (typeof leadType !== "string") return { ok: false, error: leadType.error };
  const phone = readString(data, "phone", FIELD_LIMITS.phone, false);
  if (typeof phone !== "string") return { ok: false, error: phone.error };
  const details = readString(data, "details", FIELD_LIMITS.details, false);
  if (typeof details !== "string") return { ok: false, error: details.error };

  const payload: HomesLeadInquiryPayload = {
    type: "homes-lead",
    leadType,
    name,
    email,
    phone,
    details,
    pageUrl,
    website,
  };
  return { ok: true, payload, honeypotTriggered };
}
