import { getSql } from "@/lib/db/neon";
import { getListingsByType, sortListings } from "./index";
import type { DirectoryProfileContent } from "./profileFields";
import type { DirectoryListing, ListingPlan } from "./types";

export type DirectoryProfileRow = {
  slug: string;
  content: DirectoryProfileContent;
  published: boolean;
  plan: ListingPlan;
  complimentary_featured: boolean;
  featured_rank: number;
  updated_at?: string;
};

export async function getDirectoryProfiles(publishedOnly: boolean) {
  if (!process.env.DATABASE_URL?.trim()) return [];

  try {
    const sql = getSql();
    return (await sql`
      SELECT slug, content, published, plan, complimentary_featured, featured_rank, updated_at::text AS updated_at
      FROM directory_profiles
      WHERE (${!publishedOnly} OR published)
      ORDER BY featured_rank, slug
    `) as DirectoryProfileRow[];
  } catch (error) {
    // Allow existing deployments to serve their static directory before migration.
    if (publishedOnly && (error as { code?: string }).code === "42P01") return [];
    throw error;
  }
}

export function profileListing(row: DirectoryProfileRow): DirectoryListing {
  const content = row.content;
  return {
    id: row.slug,
    slug: row.slug,
    type: "business",
    name: content.name ?? "",
    category: content.category ?? "",
    categoryId: content.categoryId ?? "",
    specialtyIds: content.specialties?.split(",").map((item) => item.trim()).filter(Boolean),
    headline: content.headline,
    shortDescription: content.shortDescription ?? "",
    fullDescription: content.fullDescription ?? "",
    image: content.image ?? "",
    imageAlt: content.imageAlt ?? "",
    logo: content.logo,
    gallery: content.gallery,
    serviceArea: content.serviceArea,
    websiteUrl: content.websiteUrl,
    phone: content.phone,
    email: content.email,
    bookingUrl: content.estimateUrl,
    primaryCtaLabel: content.estimateLabel,
    enableShareCta: true,
    plan: row.plan,
    featuredRank: row.featured_rank,
    isSponsored: row.plan === "featured",
    seoTitle: content.seoTitle,
    seoDescription: content.seoDescription,
    enhancedProfile: {
      heroDescription: content.heroDescription,
      aboutHeading: content.aboutHeading,
      sections: content.sections,
      galleryIntro: content.galleryIntro,
      illustrativeImages: content.illustrativeImages,
      closingHeading: content.closingHeading,
      closingDescription: content.closingDescription,
    },
  };
}

export async function getPublicBusinessListings() {
  const existing = getListingsByType("business");
  const profiles = await getDirectoryProfiles(true);
  const existingSlugs = new Set(existing.map((listing) => listing.slug));
  return sortListings([
    ...existing,
    ...profiles.filter((row) => !existingSlugs.has(row.slug)).map(profileListing),
  ]);
}
