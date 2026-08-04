import { businessCategories } from "@/lib/directory/categories";
import type { DirectoryConfig } from "@/lib/directories/types";

export const affordablePompanoDirectory: DirectoryConfig = {
  id: "affordable-pompano",
  brandName: "Affordable Pompano",
  city: "Pompano Beach",
  state: "Florida",
  stateCode: "FL",
  websiteUrl: "https://affordablepompano.com",
  contactEmail: "hello@affordablepompano.com",
  submissionReferencePrefix: "AP",
  logoPath: "/images/logo.png",
  defaultCity: "Pompano Beach",
  defaultStateCode: "FL",
  supportedPackages: [
    {
      id: "business-listing",
      label: "Business Listing",
      shortLabel: "Business Listing",
    },
    {
      id: "featured-business",
      label: "Featured Business Listing",
      shortLabel: "Featured Business",
    },
    {
      id: "homepage-spotlight",
      label: "Homepage Spotlight",
      shortLabel: "Homepage Spotlight",
    },
    {
      id: "featured-realtor",
      label: "Featured Realtor",
      shortLabel: "Featured Realtor",
    },
    {
      id: "category-leader",
      label: "Category Leader",
      shortLabel: "Category Leader",
    },
    {
      id: "newsletter-spotlight",
      label: "Newsletter Spotlight",
      shortLabel: "Newsletter Spotlight",
    },
  ],
  categories: businessCategories,
  theme: {
    accent: "#2a8b8b",
    accentSoft: "rgba(42, 139, 139, 0.12)",
    surface: "#fffcf7",
    text: "#1b3a4b",
  },
  copy: {
    onboardingTitleTemplate: "Let’s build your {brandName} business page.",
    onboardingSubtitle:
      "Complete the steps below so our team can create an accurate, professional, and locally optimized page for your business.",
    paymentNote:
      "Already completed payment? This is the next step for creating your business page.",
    seoAuthorizationLabelTemplate:
      "I authorize {brandName} to improve my wording for clarity, local SEO, formatting, and search visibility while keeping the information accurate.",
    publishingAuthorizationLabelTemplate:
      "I confirm that I am authorized to submit this business information and media and that {brandName} may publish them.",
    reviewDisclaimer:
      "Please review your information carefully. Our team may adjust formatting and SEO presentation while keeping the facts accurate.",
    successTitle: "Thank you! We received your business information.",
    successBodyTemplate:
      "Our team will review everything and contact you if any additional information is needed. Once approved, we’ll begin building your {brandName} business page.",
    customerEmailSubjectTemplate:
      "We received your {brandName} business information",
    customerEmailBody:
      "Thank you! We received your business information and will begin reviewing it. We’ll contact you if anything else is needed before your page is published.",
    internalEmailSubjectTemplate:
      "[{brandName}] New Business Onboarding — {businessName}",
    packageNotSpecified: "Package not specified",
    categoryLeaderAcknowledgmentText:
      "Category Leader placement is subject to approval and availability.",
  },
};
