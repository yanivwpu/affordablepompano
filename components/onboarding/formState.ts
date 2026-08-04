"use client";

import type { DirectoryConfig } from "@/lib/directories/types";
import type {
  DayHours,
  MediaAsset,
  OnboardingFaq,
  OnboardingService,
} from "@/lib/onboarding/types";
import { WEEKDAYS } from "@/lib/onboarding/types";

export type OnboardingFormState = {
  directoryId: string;
  packageId: string;
  paymentEmail: string;
  paymentReference: string;
  contact: {
    name: string;
    email: string;
    phone: string;
    jobTitle: string;
  };
  business: {
    name: string;
    legalName: string;
    email: string;
    phone: string;
    website: string;
    street: string;
    suite: string;
    city: string;
    state: string;
    zip: string;
    hideStreetAddress: boolean;
    googleBusinessUrl: string;
    googleMapsUrl: string;
    yearEstablished: string;
    languages: string;
  };
  primaryCategoryId: string;
  secondaryCategoryId: string;
  specialtyIds: string[];
  otherText: string;
  content: {
    headline: string;
    shortDescription: string;
    fullDescription: string;
    primaryServicesText: string;
    whyChooseUs: string;
    serviceAreas: string;
    certifications: string;
    awards: string;
    specialOffers: string;
    anythingElse: string;
  };
  services: OnboardingService[];
  faqs: OnboardingFaq[];
  cta: {
    primaryCta: string;
    bookingUrl: string;
    quoteUrl: string;
    orderUrl: string;
    consultationUrl: string;
  };
  enabledSocials: string[];
  social: {
    facebook: string;
    instagram: string;
    linkedin: string;
    tiktok: string;
    youtube: string;
    x: string;
    pinterest: string;
  };
  byAppointmentOnly: boolean;
  hoursNotes: string;
  schedule: DayHours[];
  logo: MediaAsset | null;
  cover: MediaAsset | null;
  ownerPhoto: MediaAsset | null;
  gallery: MediaAsset[];
  promoImage: MediaAsset | null;
  videoUrl: string;
  youtubeOrVimeoUrl: string;
  packageDetails: Record<string, string | boolean | MediaAsset | null>;
  seoAuthorization: boolean;
  publishingAuthorization: boolean;
  website: string;
  clientSubmitToken: string;
};

export function createInitialFormState(
  directory: DirectoryConfig,
  packageId: string,
): OnboardingFormState {
  return {
    directoryId: directory.id,
    packageId,
    paymentEmail: "",
    paymentReference: "",
    contact: { name: "", email: "", phone: "", jobTitle: "" },
    business: {
      name: "",
      legalName: "",
      email: "",
      phone: "",
      website: "",
      street: "",
      suite: "",
      city: directory.defaultCity,
      state: directory.defaultStateCode,
      zip: "",
      hideStreetAddress: false,
      googleBusinessUrl: "",
      googleMapsUrl: "",
      yearEstablished: "",
      languages: "",
    },
    primaryCategoryId: "",
    secondaryCategoryId: "",
    specialtyIds: [],
    otherText: "",
    content: {
      headline: "",
      shortDescription: "",
      fullDescription: "",
      primaryServicesText: "",
      whyChooseUs: "",
      serviceAreas: "",
      certifications: "",
      awards: "",
      specialOffers: "",
      anythingElse: "",
    },
    services: [],
    faqs: [],
    cta: {
      primaryCta: "",
      bookingUrl: "",
      quoteUrl: "",
      orderUrl: "",
      consultationUrl: "",
    },
    enabledSocials: [],
    social: {
      facebook: "",
      instagram: "",
      linkedin: "",
      tiktok: "",
      youtube: "",
      x: "",
      pinterest: "",
    },
    byAppointmentOnly: false,
    hoursNotes: "",
    schedule: WEEKDAYS.map((day) => ({
      day,
      closed: day === "Sunday",
      open24Hours: false,
      open: day === "Sunday" ? "" : "09:00",
      close: day === "Sunday" ? "" : "17:00",
    })),
    logo: null,
    cover: null,
    ownerPhoto: null,
    gallery: [],
    promoImage: null,
    videoUrl: "",
    youtubeOrVimeoUrl: "",
    packageDetails: {},
    seoAuthorization: false,
    publishingAuthorization: false,
    website: "",
    clientSubmitToken:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `tok-${Date.now()}`,
  };
}

export function formStateToPayload(state: OnboardingFormState) {
  const social: Record<string, string> = {};
  for (const key of state.enabledSocials) {
    const value = state.social[key as keyof typeof state.social];
    if (value) social[key] = value;
  }

  return {
    website: state.website,
    directoryId: state.directoryId,
    packageId: state.packageId,
    paymentEmail: state.paymentEmail,
    paymentReference: state.paymentReference,
    contact: state.contact,
    business: state.business,
    category: {
      primaryCategoryId: state.primaryCategoryId,
      specialtyIds: state.specialtyIds,
      secondaryCategoryId: state.secondaryCategoryId || undefined,
      otherText: state.otherText,
    },
    content: state.content,
    services: state.services.filter((s) => s.name.trim()),
    faqs: state.faqs.filter((f) => f.question.trim() && f.answer.trim()),
    cta: state.cta,
    social,
    hours: {
      byAppointmentOnly: state.byAppointmentOnly,
      notes: state.hoursNotes,
      schedule: state.schedule,
    },
    media: {
      logo: state.logo,
      cover: state.cover,
      ownerPhoto: state.ownerPhoto,
      gallery: state.gallery,
      promoImage: state.promoImage,
      videoUrl: state.videoUrl,
      youtubeOrVimeoUrl: state.youtubeOrVimeoUrl,
    },
    packageDetails: state.packageDetails,
    seoAuthorization: state.seoAuthorization,
    publishingAuthorization: state.publishingAuthorization,
    clientSubmitToken: state.clientSubmitToken,
  };
}

export const inputClass =
  "mt-1.5 w-full rounded-sm border border-sand-dark bg-cream px-4 py-3 text-sm text-navy focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal";

export const labelClass = "block text-sm font-medium text-navy";
