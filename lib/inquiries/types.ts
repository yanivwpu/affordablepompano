export const INQUIRY_FORM_TYPES = [
  "contact",
  "advertise",
  "homes-lead",
] as const;

export type InquiryFormType = (typeof INQUIRY_FORM_TYPES)[number];

export const INQUIRY_SUCCESS_MESSAGE =
  "Thank you! Your message has been sent. We'll get back to you shortly.";

export const INQUIRY_ERROR_MESSAGE =
  "We couldn't send your message. Please try again.";

export const FIELD_LIMITS = {
  name: 120,
  email: 254,
  subject: 200,
  message: 5000,
  businessName: 200,
  package: 120,
  leadType: 120,
  phone: 40,
  details: 5000,
  pageUrl: 2000,
  website: 200,
} as const;

export type ContactInquiryPayload = {
  type: "contact";
  name: string;
  email: string;
  subject: string;
  message: string;
  pageUrl: string;
  website?: string;
};

export type AdvertiseInquiryPayload = {
  type: "advertise";
  name: string;
  businessName: string;
  email: string;
  package: string;
  message: string;
  pageUrl: string;
  website?: string;
};

export type HomesLeadInquiryPayload = {
  type: "homes-lead";
  leadType: string;
  name: string;
  email: string;
  phone: string;
  details: string;
  pageUrl: string;
  website?: string;
};

export type InquiryPayload =
  | ContactInquiryPayload
  | AdvertiseInquiryPayload
  | HomesLeadInquiryPayload;
