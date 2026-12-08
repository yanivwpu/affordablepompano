import {
  getVisibilityPackage,
  isValidAdvertisePackageId,
  newsletterSpotlightPackage,
  resolvePackageId,
} from "@/lib/advertise";

export const CHECKOUT_PACKAGE_IDS = [
  "business-listing",
  "featured-business",
  "homepage-spotlight",
  "featured-realtor",
  "category-leader",
  "newsletter-spotlight",
] as const;

export type CheckoutPackageId = (typeof CHECKOUT_PACKAGE_IDS)[number];

export type PackageCheckoutConfig = {
  packageId: CheckoutPackageId;
  displayName: string;
  priceDisplay: string;
  /** Live Stripe Payment Link URL, or null when not configured */
  paymentLink: string | null;
  onboardingPath: string;
  ctaLabel: string;
  inactiveCtaLabel?: string;
  active: boolean;
  availabilityNote?: string;
};

// Keep package metadata and post-purchase onboarding available while new sales are paused.
const PAUSED_CHECKOUT_LABELS: Partial<Record<CheckoutPackageId, string>> = {
  "newsletter-spotlight": "Coming soon",
};

const PAYMENT_LINK_BY_PACKAGE: Record<CheckoutPackageId, string | undefined> = {
  "business-listing": process.env.NEXT_PUBLIC_STRIPE_LINK_BUSINESS_LISTING,
  "featured-business": process.env.NEXT_PUBLIC_STRIPE_LINK_FEATURED_BUSINESS,
  "homepage-spotlight": process.env.NEXT_PUBLIC_STRIPE_LINK_HOMEPAGE_SPOTLIGHT,
  "featured-realtor": process.env.NEXT_PUBLIC_STRIPE_LINK_FEATURED_REALTOR,
  "category-leader": process.env.NEXT_PUBLIC_STRIPE_LINK_CATEGORY_LEADER,
  "newsletter-spotlight": process.env.NEXT_PUBLIC_STRIPE_LINK_NEWSLETTER_SPOTLIGHT,
};

function readPaymentLink(packageId: CheckoutPackageId): string | null {
  const value = PAYMENT_LINK_BY_PACKAGE[packageId]?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

const CTA_LABELS: Record<CheckoutPackageId, string> = {
  "business-listing": "Get Listed",
  "featured-business": "Become Featured",
  "homepage-spotlight": "Reserve Spotlight",
  "featured-realtor": "Become a Featured Realtor",
  "category-leader": "Become Category Leader",
  "newsletter-spotlight": "Reserve Newsletter Spot",
};

const AVAILABILITY_NOTES: Partial<Record<CheckoutPackageId, string>> = {
  "homepage-spotlight": "Limited spots available.",
  "featured-realtor": "Limited availability.",
  "category-leader":
    "Subject to category availability and final approval.",
};

function priceDisplayFor(packageId: CheckoutPackageId): string {
  const pkg =
    packageId === "newsletter-spotlight"
      ? newsletterSpotlightPackage
      : getVisibilityPackage(packageId);
  if (!pkg) return "";
  return `${pkg.price}${pkg.priceNote ? ` ${pkg.priceNote}` : ""}${pkg.period}`;
}

function displayNameFor(packageId: CheckoutPackageId): string {
  const pkg =
    packageId === "newsletter-spotlight"
      ? newsletterSpotlightPackage
      : getVisibilityPackage(packageId);
  return pkg?.title ?? packageId;
}

export function isCheckoutPackageId(value: string): value is CheckoutPackageId {
  return (CHECKOUT_PACKAGE_IDS as readonly string[]).includes(value);
}

export function resolveCheckoutPackageId(
  raw: string | null | undefined,
): CheckoutPackageId | null {
  if (!raw?.trim()) return null;
  if (!isValidAdvertisePackageId(raw)) return null;
  const resolved = resolvePackageId(raw.trim());
  return isCheckoutPackageId(resolved) ? resolved : null;
}

export function getPackageCheckoutConfig(
  packageId: string,
): PackageCheckoutConfig | null {
  const id = resolveCheckoutPackageId(packageId);
  if (!id) return null;

  const inactiveCtaLabel = PAUSED_CHECKOUT_LABELS[id];
  const paymentLink = inactiveCtaLabel ? null : readPaymentLink(id);
  return {
    packageId: id,
    displayName: displayNameFor(id),
    priceDisplay: priceDisplayFor(id),
    paymentLink,
    onboardingPath: `/business-onboarding?directory=affordable-pompano&package=${id}`,
    ctaLabel: CTA_LABELS[id],
    inactiveCtaLabel,
    active: Boolean(paymentLink),
    availabilityNote: AVAILABILITY_NOTES[id],
  };
}

export function getAllPackageCheckoutConfigs(): PackageCheckoutConfig[] {
  return CHECKOUT_PACKAGE_IDS.map(
    (id) => getPackageCheckoutConfig(id)!,
  );
}

export function getListingPurchaseSuccessPath(packageId: CheckoutPackageId): string {
  return `/listing-purchase-success?package=${packageId}`;
}

/** Stripe dashboard success redirect target (relative path + query). */
export const STRIPE_SUCCESS_PATH_TEMPLATE =
  "/listing-purchase-success?package={package-id}";
