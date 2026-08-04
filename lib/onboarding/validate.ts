import {
  getDirectoryConfig,
  isValidDirectoryId,
  resolveDirectoryPackageId,
} from "@/lib/directories";
import type { DirectoryConfig } from "@/lib/directories/types";
import type {
  DayHours,
  MediaAsset,
  OnboardingFaq,
  OnboardingPayload,
  OnboardingService,
} from "@/lib/onboarding/types";
import { PRIMARY_CTA_OPTIONS, WEEKDAYS } from "@/lib/onboarding/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^https?:\/\/.+/i;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function str(
  data: Record<string, unknown>,
  key: string,
  max: number,
  required = false,
): string | { error: string } {
  const raw = data[key];
  if (raw == null || raw === "") {
    return required ? { error: `Missing field: ${key}` } : "";
  }
  if (typeof raw !== "string") return { error: `Invalid field: ${key}` };
  const trimmed = raw.trim();
  if (required && !trimmed) return { error: `Missing field: ${key}` };
  if (trimmed.length > max) return { error: `Field too long: ${key}` };
  return trimmed;
}

function bool(data: Record<string, unknown>, key: string): boolean {
  return data[key] === true || data[key] === "true";
}

function optionalUrl(
  data: Record<string, unknown>,
  key: string,
): string | { error: string } {
  const value = str(data, key, 500);
  if (typeof value !== "string") return value;
  if (value && !URL_RE.test(value)) return { error: `Invalid URL: ${key}` };
  return value;
}

export function parseMediaAsset(value: unknown): MediaAsset | null {
  if (!value || typeof value !== "object") return null;
  const rec = value as Record<string, unknown>;
  if (typeof rec.url !== "string" || !rec.url.trim()) return null;
  if (!/^https:\/\/res\.cloudinary\.com\//i.test(rec.url.trim()) &&
      !/^https:\/\//i.test(rec.url.trim())) {
    return null;
  }
  return {
    url: rec.url.trim(),
    publicId: typeof rec.publicId === "string" ? rec.publicId : undefined,
    bytes: typeof rec.bytes === "number" ? rec.bytes : undefined,
    format: typeof rec.format === "string" ? rec.format : undefined,
    width: typeof rec.width === "number" ? rec.width : undefined,
    height: typeof rec.height === "number" ? rec.height : undefined,
  };
}

export type ValidationMode = "draft" | "final";

export type OnboardingValidationResult =
  | {
      ok: true;
      data: OnboardingPayload;
      packageLabel: string;
      directory: DirectoryConfig;
      honeypotTriggered: boolean;
    }
  | { ok: false; error: string };

export function validateOnboardingPayload(
  body: unknown,
  mode: ValidationMode = "final",
): OnboardingValidationResult {
  const data = asRecord(body);
  if (!data) return { ok: false, error: "Invalid request body." };

  const websiteHp = str(data, "website", 200);
  if (typeof websiteHp !== "string") return { ok: false, error: websiteHp.error };
  const honeypotTriggered = websiteHp.length > 0;

  const directoryIdRaw = str(data, "directoryId", 80);
  if (typeof directoryIdRaw !== "string") {
    return { ok: false, error: directoryIdRaw.error };
  }
  const directoryId = directoryIdRaw || "affordable-pompano";
  if (!isValidDirectoryId(directoryId)) {
    return { ok: false, error: "Invalid directory." };
  }
  const directory = getDirectoryConfig(directoryId);

  const packageRaw = str(data, "packageId", 120);
  if (typeof packageRaw !== "string") return { ok: false, error: packageRaw.error };
  const resolved = resolveDirectoryPackageId(directory, packageRaw || null);
  const packageId = resolved.packageId;
  const packageLabel = resolved.packageLabel;

  if (mode === "final" && !resolved.isSpecified && !honeypotTriggered) {
    // Allow final submit with "not specified" only if they somehow got there —
    // still valid, package stays unspecified
  }

  const requireFinal = mode === "final" && !honeypotTriggered;

  const contactRec = asRecord(data.contact) ?? {};
  const contactName = str(contactRec, "name", 120, requireFinal);
  if (typeof contactName !== "string") return { ok: false, error: contactName.error };
  const contactEmail = str(contactRec, "email", 254, requireFinal);
  if (typeof contactEmail !== "string") return { ok: false, error: contactEmail.error };
  if (contactEmail && !EMAIL_RE.test(contactEmail)) {
    return { ok: false, error: "Invalid contact email." };
  }
  const contactPhone = str(contactRec, "phone", 40, requireFinal);
  if (typeof contactPhone !== "string") return { ok: false, error: contactPhone.error };
  const jobTitle = str(contactRec, "jobTitle", 120);
  if (typeof jobTitle !== "string") return { ok: false, error: jobTitle.error };

  const businessRec = asRecord(data.business) ?? {};
  const businessName = str(businessRec, "name", 200, requireFinal);
  if (typeof businessName !== "string") return { ok: false, error: businessName.error };
  const hideStreetAddress = bool(businessRec, "hideStreetAddress");

  const business: OnboardingPayload["business"] = {
    name: businessName || "",
    hideStreetAddress,
  };
  for (const key of [
    "legalName",
    "email",
    "phone",
    "street",
    "suite",
    "city",
    "state",
    "zip",
    "yearEstablished",
    "languages",
  ] as const) {
    const value = str(businessRec, key, 200);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) business[key] = value;
  }
  for (const key of ["website", "googleBusinessUrl", "googleMapsUrl"] as const) {
    const value = optionalUrl(businessRec, key);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) business[key] = value;
  }
  if (business.email && !EMAIL_RE.test(business.email)) {
    return { ok: false, error: "Invalid business email." };
  }

  const categoryRec = asRecord(data.category) ?? {};
  const primaryCategoryId = str(categoryRec, "primaryCategoryId", 80, requireFinal);
  if (typeof primaryCategoryId !== "string") {
    return { ok: false, error: primaryCategoryId.error };
  }
  const parent = directory.categories.find((c) => c.id === primaryCategoryId);
  if (requireFinal && primaryCategoryId && !parent) {
    return { ok: false, error: "Invalid primary category." };
  }
  const specialtyIdsRaw = categoryRec.specialtyIds;
  const specialtyIds = Array.isArray(specialtyIdsRaw)
    ? specialtyIdsRaw.filter((id): id is string => typeof id === "string").slice(0, 20)
    : [];
  const validSpecialtyIds = new Set((parent?.specialties ?? []).map((s) => s.id));
  const filteredSpecialtyIds = specialtyIds.filter((id) => validSpecialtyIds.has(id));
  const specialtyTitles = filteredSpecialtyIds.map(
    (id) => parent?.specialties?.find((s) => s.id === id)?.title ?? id,
  );
  const secondaryCategoryId = str(categoryRec, "secondaryCategoryId", 80);
  if (typeof secondaryCategoryId !== "string") {
    return { ok: false, error: secondaryCategoryId.error };
  }
  const secondary = directory.categories.find((c) => c.id === secondaryCategoryId);
  if (secondaryCategoryId && !secondary) {
    return { ok: false, error: "Invalid secondary category." };
  }
  const otherText = str(categoryRec, "otherText", 200);
  if (typeof otherText !== "string") return { ok: false, error: otherText.error };

  const contentRec = asRecord(data.content) ?? {};
  const fullDescription = str(contentRec, "fullDescription", 8000, requireFinal);
  if (typeof fullDescription !== "string") {
    return { ok: false, error: fullDescription.error };
  }
  const content: OnboardingPayload["content"] = {
    fullDescription: fullDescription || "",
  };
  for (const key of [
    "headline",
    "shortDescription",
    "primaryServicesText",
    "whyChooseUs",
    "serviceAreas",
    "certifications",
    "awards",
    "specialOffers",
    "anythingElse",
  ] as const) {
    const value = str(contentRec, key, key === "shortDescription" ? 500 : 4000);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) content[key] = value;
  }

  const servicesRaw = Array.isArray(data.services) ? data.services : [];
  const services: OnboardingService[] = [];
  for (const item of servicesRaw.slice(0, 20)) {
    const rec = asRecord(item);
    if (!rec) continue;
    const name = str(rec, "name", 200);
    if (typeof name !== "string" || !name) continue;
    const description = str(rec, "description", 1000);
    if (typeof description !== "string") return { ok: false, error: description.error };
    const url = optionalUrl(rec, "url");
    if (typeof url !== "string") return { ok: false, error: url.error };
    services.push({
      name,
      description: description || undefined,
      url: url || undefined,
    });
  }

  const faqsRaw = Array.isArray(data.faqs) ? data.faqs : [];
  const faqs: OnboardingFaq[] = [];
  for (const item of faqsRaw.slice(0, 12)) {
    const rec = asRecord(item);
    if (!rec) continue;
    const question = str(rec, "question", 300);
    const answer = str(rec, "answer", 2000);
    if (typeof question !== "string" || typeof answer !== "string") continue;
    if (!question || !answer) continue;
    faqs.push({ question, answer });
  }

  const ctaRec = asRecord(data.cta) ?? {};
  const primaryCta = str(ctaRec, "primaryCta", 80);
  if (typeof primaryCta !== "string") return { ok: false, error: primaryCta.error };
  if (primaryCta && !(PRIMARY_CTA_OPTIONS as readonly string[]).includes(primaryCta)) {
    return { ok: false, error: "Invalid primary CTA." };
  }
  const cta: OnboardingPayload["cta"] = {};
  if (primaryCta) cta.primaryCta = primaryCta;
  for (const key of [
    "bookingUrl",
    "quoteUrl",
    "orderUrl",
    "consultationUrl",
  ] as const) {
    const value = optionalUrl(ctaRec, key);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) cta[key] = value;
  }

  const socialRec = asRecord(data.social) ?? {};
  const social: OnboardingPayload["social"] = {};
  for (const key of [
    "facebook",
    "instagram",
    "linkedin",
    "tiktok",
    "youtube",
    "x",
    "pinterest",
  ] as const) {
    const value = optionalUrl(socialRec, key);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) social[key] = value;
  }

  const hoursRec = asRecord(data.hours) ?? {};
  const byAppointmentOnly = bool(hoursRec, "byAppointmentOnly");
  const hoursNotes = str(hoursRec, "notes", 1000);
  if (typeof hoursNotes !== "string") return { ok: false, error: hoursNotes.error };
  const scheduleRaw = hoursRec.schedule;
  const schedule: DayHours[] = [];
  for (const dayName of WEEKDAYS) {
    const entry = Array.isArray(scheduleRaw)
      ? (scheduleRaw.find(
          (item) =>
            item &&
            typeof item === "object" &&
            (item as { day?: string }).day === dayName,
        ) as Record<string, unknown> | undefined)
      : undefined;
    schedule.push({
      day: dayName,
      closed: entry?.closed === true,
      open24Hours: entry?.open24Hours === true,
      open: typeof entry?.open === "string" ? entry.open : undefined,
      close: typeof entry?.close === "string" ? entry.close : undefined,
    });
  }

  const mediaRec = asRecord(data.media) ?? {};
  const logo = parseMediaAsset(mediaRec.logo);
  if (requireFinal && !logo) return { ok: false, error: "Logo is required." };
  const galleryRaw = Array.isArray(mediaRec.gallery) ? mediaRec.gallery : [];
  const gallery = galleryRaw
    .map(parseMediaAsset)
    .filter((item): item is MediaAsset => Boolean(item))
    .slice(0, 12);
  const videoUrl = optionalUrl(mediaRec, "videoUrl");
  if (typeof videoUrl !== "string") return { ok: false, error: videoUrl.error };
  const youtubeOrVimeoUrl = optionalUrl(mediaRec, "youtubeOrVimeoUrl");
  if (typeof youtubeOrVimeoUrl !== "string") {
    return { ok: false, error: youtubeOrVimeoUrl.error };
  }

  const detailsRec = asRecord(data.packageDetails) ?? {};
  const packageDetails: OnboardingPayload["packageDetails"] = {
    featuredImage: parseMediaAsset(detailsRec.featuredImage),
    homepageImage: parseMediaAsset(detailsRec.homepageImage),
    realtorHeadshot: parseMediaAsset(detailsRec.realtorHeadshot),
    newsletterImage: parseMediaAsset(detailsRec.newsletterImage),
    categoryLeaderAcknowledged: bool(detailsRec, "categoryLeaderAcknowledged"),
  };
  for (const key of [
    "featuredHeadline",
    "featuredPromoMessage",
    "homepageHeadline",
    "homepageCopy",
    "homepageDates",
    "homepageCtaUrl",
    "agentName",
    "brokerage",
    "licenseNumber",
    "marketsServed",
    "buyerServices",
    "sellerServices",
    "propertySearchUrl",
    "homeValueUrl",
    "realtorBookingUrl",
    "featuredPropertyUrls",
    "categoryLeaderCategory",
    "leadershipHeadline",
    "categoryValueProp",
    "newsletterHeadline",
    "newsletterCopy",
    "newsletterDate",
    "newsletterCtaText",
    "newsletterCtaUrl",
  ] as const) {
    const max = key.includes("Url") || key.includes("Urls") ? 2000 : 4000;
    if (key.endsWith("Url") || key === "homepageCtaUrl" || key === "newsletterCtaUrl") {
      const value = optionalUrl(detailsRec, key);
      if (typeof value !== "string") return { ok: false, error: value.error };
      if (value) packageDetails[key] = value;
    } else {
      const value = str(detailsRec, key, max);
      if (typeof value !== "string") return { ok: false, error: value.error };
      if (value) packageDetails[key] = value;
    }
  }

  if (
    requireFinal &&
    packageId === "category-leader" &&
    !packageDetails.categoryLeaderAcknowledged
  ) {
    return {
      ok: false,
      error: "Please acknowledge Category Leader placement terms.",
    };
  }

  const seoAuthorization = bool(data, "seoAuthorization");
  const publishingAuthorization = bool(data, "publishingAuthorization");
  if (requireFinal && !publishingAuthorization) {
    return { ok: false, error: "Publishing authorization is required." };
  }

  const paymentEmail = str(data, "paymentEmail", 254);
  if (typeof paymentEmail !== "string") return { ok: false, error: paymentEmail.error };
  if (paymentEmail && !EMAIL_RE.test(paymentEmail)) {
    return { ok: false, error: "Invalid payment email." };
  }
  const paymentReference = str(data, "paymentReference", 200);
  if (typeof paymentReference !== "string") {
    return { ok: false, error: paymentReference.error };
  }
  const clientSubmitToken = str(data, "clientSubmitToken", 120);
  if (typeof clientSubmitToken !== "string") {
    return { ok: false, error: clientSubmitToken.error };
  }

  return {
    ok: true,
    honeypotTriggered,
    directory,
    packageLabel,
    data: {
      directoryId,
      packageId,
      paymentEmail: paymentEmail || undefined,
      paymentReference: paymentReference || undefined,
      contact: {
        name: contactName || "",
        email: contactEmail || "",
        phone: contactPhone || "",
        jobTitle: jobTitle || undefined,
      },
      business,
      category: {
        primaryCategoryId: primaryCategoryId || "",
        primaryCategoryTitle: parent?.title ?? "",
        specialtyIds: filteredSpecialtyIds,
        specialtyTitles,
        secondaryCategoryId: secondaryCategoryId || undefined,
        secondaryCategoryTitle: secondary?.title,
        otherText: otherText || undefined,
      },
      content,
      services,
      faqs,
      cta,
      social,
      hours: {
        byAppointmentOnly,
        notes: hoursNotes || undefined,
        schedule,
      },
      media: {
        logo,
        cover: parseMediaAsset(mediaRec.cover),
        ownerPhoto: parseMediaAsset(mediaRec.ownerPhoto),
        gallery,
        promoImage: parseMediaAsset(mediaRec.promoImage),
        videoUrl: videoUrl || undefined,
        youtubeOrVimeoUrl: youtubeOrVimeoUrl || undefined,
      },
      packageDetails,
      seoAuthorization,
      publishingAuthorization,
      clientSubmitToken: clientSubmitToken || undefined,
    },
  };
}

/** Pure helpers exported for unit tests */
export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value);
}

export function isValidHttpUrl(value: string): boolean {
  return URL_RE.test(value);
}
