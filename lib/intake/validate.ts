import { businessCategories } from "@/lib/directory/categories";
import {
  getIntakePackageLabel,
  INTAKE_PACKAGE_NOT_SPECIFIED,
  resolveIntakePackageId,
} from "@/lib/intake/packages";
import type {
  BusinessIntakeInsert,
  DayHours,
  MediaAsset,
} from "@/lib/intake/types";
import { PRIMARY_CTA_OPTIONS, WEEKDAYS } from "@/lib/intake/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function parseMediaAsset(value: unknown): MediaAsset | null {
  if (!value || typeof value !== "object") return null;
  const rec = value as Record<string, unknown>;
  if (typeof rec.url !== "string" || !rec.url.trim()) return null;
  return {
    url: rec.url.trim(),
    publicId: typeof rec.publicId === "string" ? rec.publicId : undefined,
    bytes: typeof rec.bytes === "number" ? rec.bytes : undefined,
    format: typeof rec.format === "string" ? rec.format : undefined,
    width: typeof rec.width === "number" ? rec.width : undefined,
    height: typeof rec.height === "number" ? rec.height : undefined,
  };
}

export type IntakeValidationResult =
  | { ok: true; data: BusinessIntakeInsert; honeypotTriggered: boolean }
  | { ok: false; error: string };

export function validateBusinessIntakePayload(
  body: unknown,
): IntakeValidationResult {
  const data = asRecord(body);
  if (!data) return { ok: false, error: "Invalid request body." };

  const websiteHp = str(data, "website", 200);
  if (typeof websiteHp !== "string") return { ok: false, error: websiteHp.error };
  const honeypotTriggered = websiteHp.length > 0;

  const packageRaw = str(data, "package", 120);
  if (typeof packageRaw !== "string") return { ok: false, error: packageRaw.error };
  const packageId = resolveIntakePackageId(packageRaw || null);
  const packageLabel =
    packageId === INTAKE_PACKAGE_NOT_SPECIFIED
      ? INTAKE_PACKAGE_NOT_SPECIFIED
      : getIntakePackageLabel(packageId);

  const contactRec = asRecord(data.contact) ?? {};
  const contactName = str(contactRec, "name", 120, true);
  if (typeof contactName !== "string") return { ok: false, error: contactName.error };
  const contactEmail = str(contactRec, "email", 254, true);
  if (typeof contactEmail !== "string") return { ok: false, error: contactEmail.error };
  if (!EMAIL_RE.test(contactEmail)) return { ok: false, error: "Invalid contact email." };
  const contactPhone = str(contactRec, "phone", 40, true);
  if (typeof contactPhone !== "string") return { ok: false, error: contactPhone.error };
  const jobTitle = str(contactRec, "jobTitle", 120);
  if (typeof jobTitle !== "string") return { ok: false, error: jobTitle.error };

  const businessRec = asRecord(data.business) ?? {};
  const businessName = str(businessRec, "name", 200, true);
  if (typeof businessName !== "string") return { ok: false, error: businessName.error };

  const bizFields = [
    "website",
    "phone",
    "email",
    "street",
    "city",
    "state",
    "zip",
    "googleBusinessUrl",
    "googleMapsUrl",
    "yearsInBusiness",
  ] as const;
  const business: BusinessIntakeInsert["business"] = { name: businessName };
  for (const key of bizFields) {
    const value = str(businessRec, key, key.includes("Url") || key === "website" ? 500 : 120);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) business[key] = value;
  }
  if (business.email && !EMAIL_RE.test(business.email)) {
    return { ok: false, error: "Invalid business email." };
  }

  const categoryRec = asRecord(data.category) ?? {};
  const primaryCategoryId = str(categoryRec, "primaryCategoryId", 80, true);
  if (typeof primaryCategoryId !== "string") {
    return { ok: false, error: primaryCategoryId.error };
  }
  const parent = businessCategories.find((c) => c.id === primaryCategoryId);
  if (!parent) return { ok: false, error: "Invalid primary category." };

  const specialtyIdsRaw = categoryRec.specialtyIds;
  const specialtyIds = Array.isArray(specialtyIdsRaw)
    ? specialtyIdsRaw.filter((id): id is string => typeof id === "string").slice(0, 20)
    : [];
  const validSpecialtyIds = new Set((parent.specialties ?? []).map((s) => s.id));
  const filteredSpecialtyIds = specialtyIds.filter((id) => validSpecialtyIds.has(id));
  const specialtyTitles = filteredSpecialtyIds.map(
    (id) => parent.specialties?.find((s) => s.id === id)?.title ?? id,
  );
  const specialtyOther = str(categoryRec, "specialtyOther", 200);
  if (typeof specialtyOther !== "string") {
    return { ok: false, error: specialtyOther.error };
  }

  const contentRec = asRecord(data.content) ?? {};
  const fullDescription = str(contentRec, "fullDescription", 8000, true);
  if (typeof fullDescription !== "string") {
    return { ok: false, error: fullDescription.error };
  }
  const contentKeys = [
    "headline",
    "shortDescription",
    "mainServices",
    "whyChooseUs",
    "areasServed",
    "languages",
    "specialOffers",
    "anythingElse",
  ] as const;
  const content: BusinessIntakeInsert["content"] = { fullDescription };
  for (const key of contentKeys) {
    const value = str(contentRec, key, key === "shortDescription" ? 500 : 4000);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) content[key] = value;
  }

  const ctaRec = asRecord(data.cta) ?? {};
  const primaryCta = str(ctaRec, "primaryCta", 80);
  if (typeof primaryCta !== "string") return { ok: false, error: primaryCta.error };
  if (
    primaryCta &&
    !(PRIMARY_CTA_OPTIONS as readonly string[]).includes(primaryCta)
  ) {
    return { ok: false, error: "Invalid primary CTA." };
  }
  const cta: BusinessIntakeInsert["cta"] = {};
  if (primaryCta) cta.primaryCta = primaryCta;
  for (const key of ["bookingUrl", "quoteUrl", "orderUrl"] as const) {
    const value = str(ctaRec, key, 500);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) cta[key] = value;
  }

  const socialRec = asRecord(data.social) ?? {};
  const social: BusinessIntakeInsert["social"] = {};
  for (const key of [
    "facebook",
    "instagram",
    "linkedin",
    "tiktok",
    "youtube",
    "x",
  ] as const) {
    const value = str(socialRec, key, 500);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) social[key] = value;
  }

  const hoursRec = asRecord(data.hours) ?? {};
  const byAppointmentOnly = bool(hoursRec, "byAppointmentOnly");
  const scheduleRaw = hoursRec.schedule;
  const schedule: DayHours[] = [];
  if (Array.isArray(scheduleRaw)) {
    for (const dayName of WEEKDAYS) {
      const entry = scheduleRaw.find(
        (item) =>
          item &&
          typeof item === "object" &&
          (item as { day?: string }).day === dayName,
      ) as Record<string, unknown> | undefined;
      schedule.push({
        day: dayName,
        closed: entry?.closed === true,
        open: typeof entry?.open === "string" ? entry.open : undefined,
        close: typeof entry?.close === "string" ? entry.close : undefined,
      });
    }
  } else {
    for (const day of WEEKDAYS) {
      schedule.push({ day, closed: false });
    }
  }

  const mediaRec = asRecord(data.media) ?? {};
  const logo = parseMediaAsset(mediaRec.logo);
  if (!logo && !honeypotTriggered) {
    return { ok: false, error: "Logo is required." };
  }
  const galleryRaw = Array.isArray(mediaRec.gallery) ? mediaRec.gallery : [];
  const gallery = galleryRaw
    .map(parseMediaAsset)
    .filter((item): item is MediaAsset => Boolean(item))
    .slice(0, 12);
  const videoUrl = str(mediaRec, "videoUrl", 500);
  if (typeof videoUrl !== "string") return { ok: false, error: videoUrl.error };
  const youtubeOrVimeoUrl = str(mediaRec, "youtubeOrVimeoUrl", 500);
  if (typeof youtubeOrVimeoUrl !== "string") {
    return { ok: false, error: youtubeOrVimeoUrl.error };
  }

  const realtorRec = asRecord(data.realtor) ?? {};
  const realtor: BusinessIntakeInsert["realtor"] = {};
  for (const key of [
    "agentName",
    "brokerage",
    "licenseNumber",
    "marketsServed",
    "buyerServices",
    "sellerServices",
    "propertySearchUrl",
    "homeValueUrl",
    "calendlyUrl",
    "featuredListings",
  ] as const) {
    const value = str(realtorRec, key, 2000);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) realtor[key] = value;
  }

  const extrasRec = asRecord(data.packageExtras) ?? {};
  const packageExtras: BusinessIntakeInsert["packageExtras"] = {
    homepagePromoImage: parseMediaAsset(extrasRec.homepagePromoImage),
    newsletterImage: parseMediaAsset(extrasRec.newsletterImage),
  };
  for (const key of [
    "homepageHeadline",
    "homepageCampaignDates",
    "categoryLeaderNote",
    "newsletterHeadline",
    "newsletterCopy",
    "newsletterDate",
    "newsletterCtaUrl",
  ] as const) {
    const value = str(extrasRec, key, 4000);
    if (typeof value !== "string") return { ok: false, error: value.error };
    if (value) packageExtras[key] = value;
  }

  const seoAuthorization = bool(data, "seoAuthorization");
  const confirmation = bool(data, "confirmation");
  if (!honeypotTriggered && !confirmation) {
    return { ok: false, error: "Confirmation is required." };
  }

  const stripePaymentEmail = str(data, "stripePaymentEmail", 254);
  if (typeof stripePaymentEmail !== "string") {
    return { ok: false, error: stripePaymentEmail.error };
  }
  const stripePaymentReference = str(data, "stripePaymentReference", 200);
  if (typeof stripePaymentReference !== "string") {
    return { ok: false, error: stripePaymentReference.error };
  }

  return {
    ok: true,
    honeypotTriggered,
    data: {
      package: packageId,
      packageLabel,
      stripePaymentEmail: stripePaymentEmail || undefined,
      stripePaymentReference: stripePaymentReference || undefined,
      contact: {
        name: contactName,
        email: contactEmail,
        phone: contactPhone,
        jobTitle: jobTitle || undefined,
      },
      business,
      category: {
        primaryCategoryId,
        primaryCategoryTitle: parent.title,
        specialtyIds: filteredSpecialtyIds,
        specialtyTitles,
        specialtyOther: specialtyOther || undefined,
      },
      content,
      cta,
      social,
      hours: { byAppointmentOnly, schedule },
      media: {
        logo,
        cover: parseMediaAsset(mediaRec.cover),
        ownerPhoto: parseMediaAsset(mediaRec.ownerPhoto),
        gallery,
        promoImage: parseMediaAsset(mediaRec.promoImage),
        videoUrl: videoUrl || undefined,
        youtubeOrVimeoUrl: youtubeOrVimeoUrl || undefined,
      },
      realtor,
      packageExtras,
      seoAuthorization,
      confirmation,
    },
  };
}
