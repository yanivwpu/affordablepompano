import type { DirectoryListing } from "./types";
import { getEmailAddress, getWebsiteUrl } from "./listingLinks";
import { createPageMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { businessCategoryPath } from "./categoryFilter";
import { getCategoryById } from "./categories";
import { directoryPath } from "./index";
import type { Metadata } from "next";

export function createListingMetadata(listing: DirectoryListing): Metadata {
  const path = directoryPath(listing.type, listing.slug);
  const title =
    listing.seoTitle ??
    `${listing.name} | ${listing.category} in Pompano Beach`;

  return createPageMetadata({
    title,
    description: listing.seoDescription ?? listing.shortDescription,
    path,
    image: listing.image,
    imageAlt: listing.imageAlt,
  });
}

export function createListingBreadcrumbSchema(
  listing: DirectoryListing,
  sectionLabel: string,
  sectionPath: string,
) {
  const items = [
    { name: "Home", item: SITE_URL },
    { name: sectionLabel, item: `${SITE_URL}${sectionPath}` },
  ];
  if (listing.enhancedProfile && listing.type === "business") {
    const category = getCategoryById("business", listing.categoryId);
    if (category) {
      items.push({
        name: category.title,
        item: `${SITE_URL}${businessCategoryPath(category.id).split("#")[0]}`,
      });
    }
  }
  items.push({
    name: listing.name,
    item: `${SITE_URL}${directoryPath(listing.type, listing.slug)}`,
  });

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...item,
    })),
  };
}

export function createListingSchema(listing: DirectoryListing) {
  const url = `${SITE_URL}${directoryPath(listing.type, listing.slug)}`;
  const schemaType =
    listing.categoryId === "real-estate"
      ? "RealEstateAgent"
      : listing.type === "restaurant"
        ? "Restaurant"
        : listing.type === "excursion"
          ? "TouristAttraction"
          : "LocalBusiness";

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": schemaType,
    name: listing.name,
    description: listing.shortDescription,
    image: listing.image ? new URL(listing.image, SITE_URL).href : undefined,
    url,
    telephone: listing.phone,
    email: getEmailAddress(listing.email),
  };

  if (listing.address) {
    schema.address = {
      "@type": "PostalAddress",
      streetAddress: listing.address,
      addressLocality: "Pompano Beach",
      addressRegion: "FL",
      addressCountry: "US",
    };
  }

  if (listing.mapsUrl) {
    schema.hasMap = listing.mapsUrl;
  }

  if (listing.hours) {
    schema.openingHours = listing.hours;
  }

  const website = getWebsiteUrl(listing);
  if (website) {
    schema.sameAs = [website];
  }

  if (listing.type === "restaurant" && listing.priceRange) {
    schema.priceRange = listing.priceRange;
  }

  if (listing.serviceArea) {
    schema.areaServed = listing.serviceArea;
  }

  if (schemaType === "RealEstateAgent") {
    schema.jobTitle = "Luxury Realtor";
  }

  schema.publisher = {
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
  };

  return schema;
}
