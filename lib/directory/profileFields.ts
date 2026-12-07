import type { EnhancedProfile, ListingMedia } from "./types";

export const profileFields = [
  ["name", "Business name"],
  ["categoryId", "Category ID"],
  ["category", "Display category"],
  ["specialties", "Specialty IDs (comma separated)"],
  ["headline", "Headline"],
  ["shortDescription", "Card description", true],
  ["heroDescription", "Hero description", true],
  ["aboutHeading", "About heading"],
  ["fullDescription", "About copy", true],
  ["image", "Approved cover image path or URL"],
  ["imageAlt", "Cover image alt text"],
  ["logo", "Approved logo path or URL"],
  ["serviceArea", "Service area"],
  ["websiteUrl", "Official website URL"],
  ["phone", "Public phone"],
  ["email", "Public email"],
  ["estimateUrl", "Official estimate / contact URL"],
  ["estimateLabel", "Estimate button label"],
  ["galleryIntro", "Gallery introduction", true],
  ["closingHeading", "Final call-to-action heading"],
  ["closingDescription", "Final call-to-action copy", true],
  ["seoTitle", "SEO title"],
  ["seoDescription", "SEO description", true],
] as const;

type Field = (typeof profileFields)[number][0];

export type DirectoryProfileContent = Partial<Record<Field, string>> & {
  gallery?: ListingMedia[];
  illustrativeImages?: boolean;
  sections?: EnhancedProfile["sections"];
};
