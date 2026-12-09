import { foodImages } from "@/lib/foodImages";
import type { DirectoryListing } from "./types";

/** Paid restaurant directory listings — add entries as partners sign up */
export const restaurantListings: DirectoryListing[] = [
  {
    id: "pelican-reef",
    slug: "pelican-reef-raw-bar",
    name: "Pelican Reef Raw Bar",
    type: "restaurant",
    category: "Seafood",
    categoryId: "seafood",
    plan: "standard",
    shortDescription:
      "Lively raw bar for oysters, peel-and-eat shrimp, and ceviche after a beach morning.",
    fullDescription:
      "Pelican Reef Raw Bar on Atlantic Boulevard draws locals for oysters on the half shell, stone crab in season, and shareable small plates without waterfront markup.",
    image: foodImages.pelicanRawBar.src,
    imageAlt: foodImages.pelicanRawBar.alt,
    phone: "(954) 555-0168",
    address: "1200 E Atlantic Blvd, Pompano Beach, FL 33060",
    mapsUrl: "https://maps.google.com/?q=Pelican+Reef+Raw+Bar+Pompano+Beach+FL",
    hours: "Tue–Sun 11:30am–10pm · Closed Monday",
    isSponsored: true,
    isDemo: true,
    priceRange: "$$",
    meta: ["Atlantic Blvd", "Raw Bar"],
  },
];
