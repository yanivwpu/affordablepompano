import {
  businessCategories,
  businessCategoryAliases,
  getCategoryById,
  type DirectoryCategory,
  type DirectorySpecialty,
} from "./categories";
import type { DirectoryListing } from "./types";

function firstParam(value: string | string[] | undefined): string | undefined {
  if (value == null) return undefined;
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate || typeof candidate !== "string") return undefined;
  return candidate.trim() || undefined;
}

/** Normalize directory category query params to a single allowed id. */
export function resolveCategoryFilterParam(
  value: string | string[] | undefined,
  allowedIds: readonly string[],
): string | undefined {
  const normalized = firstParam(value);
  if (!normalized) return undefined;
  return allowedIds.includes(normalized) ? normalized : undefined;
}

export type BusinessDirectoryFilter = {
  categoryId?: string;
  specialtyId?: string;
  category?: DirectoryCategory;
  specialty?: DirectorySpecialty;
};

/**
 * Resolve ?category=&specialty= for the businesses hub.
 * Accepts legacy aliases (photographers, real-estate-photography, etc.).
 */
export function resolveBusinessDirectoryFilter(params: {
  category?: string | string[];
  specialty?: string | string[];
}): BusinessDirectoryFilter {
  const rawCategory = firstParam(params.category);
  const rawSpecialty = firstParam(params.specialty);

  if (!rawCategory) return {};

  const alias = businessCategoryAliases[rawCategory];
  const categoryId = alias?.categoryId ?? rawCategory;
  const category = getCategoryById("business", categoryId);
  if (!category) return {};

  const specialtyCandidate = rawSpecialty ?? alias?.specialtyId;
  const specialty =
    specialtyCandidate && category.specialties
      ? category.specialties.find((s) => s.id === specialtyCandidate)
      : undefined;

  return {
    categoryId: category.id,
    specialtyId: specialty?.id,
    category,
    specialty,
  };
}

export function listingMatchesBusinessFilter(
  listing: DirectoryListing,
  filter: BusinessDirectoryFilter,
): boolean {
  if (listing.type !== "business") return false;
  if (!filter.categoryId) return true;

  const inParent =
    listing.categoryId === filter.categoryId ||
    listing.categoryIds?.includes(filter.categoryId);

  if (!inParent) return false;
  if (!filter.specialtyId) return true;

  return listing.specialtyIds?.includes(filter.specialtyId) ?? false;
}

export function filterBusinessListings(
  listings: DirectoryListing[],
  filter: BusinessDirectoryFilter,
): DirectoryListing[] {
  if (!filter.categoryId) return listings;

  const seen = new Set<string>();
  const result: DirectoryListing[] = [];

  for (const listing of listings) {
    if (!listingMatchesBusinessFilter(listing, filter)) continue;
    if (seen.has(listing.id)) continue;
    seen.add(listing.id);
    result.push(listing);
  }

  return result;
}

export function businessCategoryFilterHref(
  categoryId: string,
  specialtyId?: string,
): string {
  const params = new URLSearchParams();
  params.set("category", categoryId);
  if (specialtyId) params.set("specialty", specialtyId);
  return `/businesses?${params.toString()}#business-directory`;
}

export function getBusinessParentCategoryIds(): string[] {
  return businessCategories.map((cat) => cat.id);
}


export const contractorsCategoryId = "contractors";
export const contractorsCategoryPath = "/businesses/categories/contractors";

export function businessCategoryPath(categoryId: string, specialtyId?: string): string {
  if (categoryId !== contractorsCategoryId) {
    return businessCategoryFilterHref(categoryId, specialtyId);
  }
  return specialtyId
    ? `${contractorsCategoryPath}?${new URLSearchParams({ specialty: specialtyId })}`
    : contractorsCategoryPath;
}
