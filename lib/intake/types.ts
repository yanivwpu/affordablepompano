export const INTAKE_STATUSES = [
  "received",
  "reviewing",
  "needs-information",
  "ready-to-publish",
  "published",
] as const;

export type IntakeStatus = (typeof INTAKE_STATUSES)[number];

export type MediaAsset = {
  url: string;
  publicId?: string;
  bytes?: number;
  format?: string;
  width?: number;
  height?: number;
};

export type DayHours = {
  day: string;
  closed: boolean;
  open?: string;
  close?: string;
};

export type BusinessIntakeContact = {
  name: string;
  jobTitle?: string;
  email: string;
  phone: string;
};

export type BusinessIntakeBusiness = {
  name: string;
  website?: string;
  phone?: string;
  email?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  googleBusinessUrl?: string;
  googleMapsUrl?: string;
  yearsInBusiness?: string;
};

export type BusinessIntakeCategory = {
  primaryCategoryId: string;
  primaryCategoryTitle: string;
  specialtyIds: string[];
  specialtyTitles: string[];
  specialtyOther?: string;
};

export type BusinessIntakeContent = {
  headline?: string;
  shortDescription?: string;
  fullDescription: string;
  mainServices?: string;
  whyChooseUs?: string;
  areasServed?: string;
  languages?: string;
  specialOffers?: string;
  anythingElse?: string;
};

export type BusinessIntakeCta = {
  primaryCta?: string;
  bookingUrl?: string;
  quoteUrl?: string;
  orderUrl?: string;
};

export type BusinessIntakeSocial = {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  tiktok?: string;
  youtube?: string;
  x?: string;
};

export type BusinessIntakeHours = {
  byAppointmentOnly: boolean;
  schedule: DayHours[];
};

export type BusinessIntakeMedia = {
  logo?: MediaAsset | null;
  cover?: MediaAsset | null;
  ownerPhoto?: MediaAsset | null;
  gallery: MediaAsset[];
  promoImage?: MediaAsset | null;
  videoUrl?: string;
  youtubeOrVimeoUrl?: string;
};

export type BusinessIntakeRealtor = {
  agentName?: string;
  brokerage?: string;
  licenseNumber?: string;
  marketsServed?: string;
  buyerServices?: string;
  sellerServices?: string;
  propertySearchUrl?: string;
  homeValueUrl?: string;
  calendlyUrl?: string;
  featuredListings?: string;
};

export type BusinessIntakePackageExtras = {
  homepageHeadline?: string;
  homepagePromoImage?: MediaAsset | null;
  homepageCampaignDates?: string;
  categoryLeaderNote?: string;
  newsletterHeadline?: string;
  newsletterCopy?: string;
  newsletterImage?: MediaAsset | null;
  newsletterDate?: string;
  newsletterCtaUrl?: string;
};

export type BusinessIntakeRecord = {
  id: string;
  status: IntakeStatus;
  package: string;
  packageLabel: string;
  stripePaymentEmail?: string | null;
  stripePaymentReference?: string | null;
  contact: BusinessIntakeContact;
  business: BusinessIntakeBusiness;
  category: BusinessIntakeCategory;
  content: BusinessIntakeContent;
  cta: BusinessIntakeCta;
  social: BusinessIntakeSocial;
  hours: BusinessIntakeHours;
  media: BusinessIntakeMedia;
  realtor: BusinessIntakeRealtor;
  packageExtras: BusinessIntakePackageExtras;
  seoAuthorization: boolean;
  confirmation: boolean;
  submittedAt: string;
  updatedAt: string;
};

export type BusinessIntakeInsert = {
  package: string;
  packageLabel: string;
  stripePaymentEmail?: string;
  stripePaymentReference?: string;
  contact: BusinessIntakeContact;
  business: BusinessIntakeBusiness;
  category: BusinessIntakeCategory;
  content: BusinessIntakeContent;
  cta: BusinessIntakeCta;
  social: BusinessIntakeSocial;
  hours: BusinessIntakeHours;
  media: BusinessIntakeMedia;
  realtor: BusinessIntakeRealtor;
  packageExtras: BusinessIntakePackageExtras;
  seoAuthorization: boolean;
  confirmation: boolean;
};

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const PRIMARY_CTA_OPTIONS = [
  "Call Now",
  "Visit Website",
  "Book Appointment",
  "Request a Quote",
  "Schedule Consultation",
  "Order Online",
  "Email",
] as const;

export const INTAKE_SUCCESS_MESSAGE =
  "Thank you! We received your business information. We'll review it and contact you if anything else is needed.";

export const INTAKE_ERROR_MESSAGE =
  "We couldn't complete your submission. Your information has not been lost. Please review the highlighted fields or try again.";

export const INTAKE_SAVED_EMAIL_FAILED_MESSAGE =
  "Thank you! We saved your business information, but our notification email had an issue. We'll still review your submission.";
