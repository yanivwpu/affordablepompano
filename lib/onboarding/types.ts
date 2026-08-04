export const ONBOARDING_STATUSES = [
  "draft",
  "received",
  "reviewing",
  "needs-information",
  "ready-to-publish",
  "published",
  "archived",
] as const;

export type OnboardingStatus = (typeof ONBOARDING_STATUSES)[number];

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
  open24Hours?: boolean;
  open?: string;
  close?: string;
};

export type OnboardingService = {
  name: string;
  description?: string;
  url?: string;
};

export type OnboardingFaq = {
  question: string;
  answer: string;
};

export type OnboardingContact = {
  name: string;
  email: string;
  phone: string;
  jobTitle?: string;
};

export type OnboardingBusiness = {
  name: string;
  legalName?: string;
  email?: string;
  phone?: string;
  website?: string;
  street?: string;
  suite?: string;
  city?: string;
  state?: string;
  zip?: string;
  hideStreetAddress?: boolean;
  googleBusinessUrl?: string;
  googleMapsUrl?: string;
  yearEstablished?: string;
  languages?: string;
};

export type OnboardingCategory = {
  primaryCategoryId: string;
  primaryCategoryTitle: string;
  specialtyIds: string[];
  specialtyTitles: string[];
  secondaryCategoryId?: string;
  secondaryCategoryTitle?: string;
  otherText?: string;
};

export type OnboardingContent = {
  headline?: string;
  shortDescription?: string;
  fullDescription: string;
  primaryServicesText?: string;
  whyChooseUs?: string;
  serviceAreas?: string;
  certifications?: string;
  awards?: string;
  specialOffers?: string;
  anythingElse?: string;
};

export type OnboardingCta = {
  primaryCta?: string;
  bookingUrl?: string;
  quoteUrl?: string;
  orderUrl?: string;
  consultationUrl?: string;
};

export type OnboardingSocial = {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  tiktok?: string;
  youtube?: string;
  x?: string;
  pinterest?: string;
};

export type OnboardingHours = {
  byAppointmentOnly: boolean;
  notes?: string;
  schedule: DayHours[];
};

export type OnboardingMedia = {
  logo?: MediaAsset | null;
  cover?: MediaAsset | null;
  ownerPhoto?: MediaAsset | null;
  gallery: MediaAsset[];
  promoImage?: MediaAsset | null;
  videoUrl?: string;
  youtubeOrVimeoUrl?: string;
};

export type OnboardingPackageDetails = {
  featuredHeadline?: string;
  featuredImage?: MediaAsset | null;
  featuredPromoMessage?: string;
  homepageHeadline?: string;
  homepageCopy?: string;
  homepageImage?: MediaAsset | null;
  homepageDates?: string;
  homepageCtaUrl?: string;
  agentName?: string;
  brokerage?: string;
  licenseNumber?: string;
  marketsServed?: string;
  buyerServices?: string;
  sellerServices?: string;
  propertySearchUrl?: string;
  homeValueUrl?: string;
  realtorBookingUrl?: string;
  featuredPropertyUrls?: string;
  realtorHeadshot?: MediaAsset | null;
  categoryLeaderCategory?: string;
  leadershipHeadline?: string;
  categoryValueProp?: string;
  categoryLeaderAcknowledged?: boolean;
  newsletterHeadline?: string;
  newsletterCopy?: string;
  newsletterImage?: MediaAsset | null;
  newsletterDate?: string;
  newsletterCtaText?: string;
  newsletterCtaUrl?: string;
};

export type OnboardingRecord = {
  id: string;
  directoryId: string;
  submissionReference: string;
  status: OnboardingStatus;
  packageId: string;
  packageLabel: string;
  paymentEmail?: string | null;
  paymentReference?: string | null;
  contact: OnboardingContact;
  business: OnboardingBusiness;
  category: OnboardingCategory;
  content: OnboardingContent;
  services: OnboardingService[];
  faqs: OnboardingFaq[];
  cta: OnboardingCta;
  social: OnboardingSocial;
  hours: OnboardingHours;
  media: OnboardingMedia;
  packageDetails: OnboardingPackageDetails;
  seoAuthorization: boolean;
  publishingAuthorization: boolean;
  clientSubmitToken?: string | null;
  internalNotes?: string | null;
  submittedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OnboardingPayload = {
  directoryId: string;
  packageId: string;
  paymentEmail?: string;
  paymentReference?: string;
  contact: OnboardingContact;
  business: OnboardingBusiness;
  category: OnboardingCategory;
  content: OnboardingContent;
  services: OnboardingService[];
  faqs: OnboardingFaq[];
  cta: OnboardingCta;
  social: OnboardingSocial;
  hours: OnboardingHours;
  media: OnboardingMedia;
  packageDetails: OnboardingPackageDetails;
  seoAuthorization: boolean;
  publishingAuthorization: boolean;
  clientSubmitToken?: string;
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
  "Get Directions",
] as const;

export const ONBOARDING_STEPS = [
  { id: "welcome", name: "Welcome" },
  { id: "business", name: "Business" },
  { id: "category", name: "Category" },
  { id: "story", name: "Story & Services" },
  { id: "contact", name: "Contact & Hours" },
  { id: "media", name: "Photos & Media" },
  { id: "package", name: "Package Details" },
  { id: "review", name: "Review" },
  { id: "submit", name: "Submit" },
] as const;

export const ONBOARDING_SUCCESS_MESSAGE =
  "Thank you! We received your business information.";

export const ONBOARDING_ERROR_MESSAGE =
  "We couldn’t complete your submission. Please review the highlighted fields or try again.";

export const ONBOARDING_SAVED_EMAIL_FAILED_MESSAGE =
  "Thank you! We saved your business information, but our notification email had an issue. We’ll still review your submission.";
