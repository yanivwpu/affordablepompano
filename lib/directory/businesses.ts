import { businessCategories as categoryDefinitions } from "./categories";
import type { DirectoryListing } from "./types";

/** Re-export shared category taxonomy for hub pages and filters */
export const businessCategories = categoryDefinitions;

export type BusinessCategoryId = (typeof businessCategories)[number]["id"];

/** Paid local business directory listings */
export const businessListings: DirectoryListing[] = [
  {
    id: "affordable-pompano",
    slug: "affordable-pompano",
    name: "Affordable Pompano",
    type: "business",
    category: "Local Guide",
    categoryId: "real-estate",
    categoryIds: ["real-estate", "services"],
    tags: [
      "Local Guide",
      "Business Directory",
      "Real Estate",
      "Community Resource",
      "Yaniv Haramati",
      "Pompano Beach",
    ],
    plan: "featured",
    sponsorTier: "featured",
    sponsorLabel: "Featured Business",
    featuredRank: 1,
    headline: "Your Local Guide to Pompano Beach",
    shortDescription:
      "Affordable Pompano helps residents and visitors discover trusted local businesses, homes for sale and rent, restaurants, attractions, local guides, and community resources—all in one place. Our mission is to support local businesses while making it easier to explore everything Pompano Beach has to offer.",
    fullDescription:
      "Affordable Pompano helps residents and visitors discover trusted local businesses, homes for sale and rent, restaurants, attractions, local guides, and community resources—all in one place.\n\nOur mission is to support local businesses while making it easier to explore everything Pompano Beach has to offer—from neighborhood guidance and dining picks to things to do and the local pros who keep the community running.",
    image: "/logo/downloads/with-background/logo-stacked-cream-bg.png",
    imageAlt: "Affordable Pompano logo — your local guide to Pompano Beach",
    logo: "/logo/downloads/transparent/icon-wave-sun-512.png",
    logoAlt: "Affordable Pompano",
    email: "hello@affordablepompano.com",
    websiteUrl: "https://affordablepompano.com",
    primaryCtaLabel: "Visit Website",
    primaryCtaUrl: "https://affordablepompano.com",
    secondaryCtaLabel: "Contact",
    secondaryCtaUrl: "/contact",
    enableContactCta: true,
    enableShareCta: true,
    serviceArea: "Pompano Beach & South Florida",
    isSponsored: true,
    meta: [
      "Local Guide",
      "Business Directory",
      "Real Estate",
      "Community Resource",
    ],
    seoTitle: "Affordable Pompano | Local Guide to Pompano Beach",
    seoDescription:
      "Your local guide to Pompano Beach — discover trusted businesses, homes, restaurants, attractions, and community resources in one place.",
  },
  {
    id: "sorty-mejia-luxury-realtor",
    slug: "sorty-mejia-luxury-realtor",
    name: "Sorty Mejia Luxury Realtor",
    type: "business",
    category: "Real Estate",
    categoryId: "real-estate",
    categoryIds: ["real-estate"],
    specialtyIds: [
      "luxury",
      "buyers-agents",
      "listing-agents",
      "property-management",
      "investors",
    ],
    tags: [
      "Luxury real estate",
      "Buyers",
      "Sellers",
      "Investors",
      "Property management",
      "Renovations",
      "Landlords",
      "Tenants",
      "South Florida",
    ],
    plan: "standard",
    shortDescription:
      "Luxury South Florida Realtor helping buyers, sellers, tenants, landlords, and investors with sales, property management, renovations, and strategic real estate guidance.",
    fullDescription:
      "Sorty Mejia is a luxury South Florida real estate advisor with 13 years of market experience and founder of The Vluue Group, a fully integrated real estate ecosystem serving sellers, buyers, tenants, landlords, and investors.\n\nHer team supports clients across sales, property management, renovations, and investment strategy, creating a seamless experience from planning to closing. For sellers, Sorty focuses on data-driven marketing, elevated digital storytelling, and strategic property preparation designed to maximize visibility, positioning, and return.\n\nClients also gain access to a curated network of trusted lenders, insurance advisors, inspectors, and other professionals to help make each transaction smoother and more confident.",
    image: "/images/businesses/sorty-mejia-headshot.png",
    imageAlt: "Sorty Mejia, luxury South Florida realtor and founder of The Vluue Group",
    imagePresentation: "portrait",
    phone: "(954) 287-0145",
    websiteUrl: "https://leosunproperties.hospitable.rentals",
    primaryCtaLabel: "Visit Website",
    primaryCtaUrl: "https://leosunproperties.hospitable.rentals",
    serviceArea: "Pompano Beach & South Florida",
    isSponsored: true,
    meta: ["Luxury Realtor", "South Florida Real Estate Advisor"],
    seoTitle: "Sorty Mejia Luxury Realtor | Affordable Pompano",
    seoDescription:
      "Meet Sorty Mejia, a luxury South Florida Realtor helping buyers, sellers, landlords, tenants, and investors with real estate sales, property management, renovations, and strategic guidance.",
  },
  {
    id: "soflo-living-media",
    slug: "soflo-living-media",
    name: "SoFlo Living Media",
    type: "business",
    category: "Photography",
    categoryId: "photography",
    categoryIds: ["photography"],
    specialtyIds: ["real-estate", "drone"],
    tags: [
      "Photography",
      "Real Estate Photography",
      "Drone Photography",
      "Property Videos",
      "Jojo Amicone",
      "South Florida",
    ],
    plan: "standard",
    shortDescription:
      "SoFlo Living Media helps real estate professionals showcase their listings with stunning visual content. From professional real estate photography and cinematic property videos to FAA-certified drone photography and videography, Jojo Amicone delivers high-quality media that helps properties stand out and attract more buyers.",
    fullDescription:
      "Jojo Amicone is the owner and lead photographer of SoFlo Living Media. She helps real estate professionals elevate their marketing through high-quality visual content that creates captivating imagery, attracts buyers, and helps properties stand out in today's competitive market.\n\nHer services include professional real estate photography, cinematic property videos, and FAA-certified drone photography and videography. Known for her creativity, attention to detail, quick turnaround times, and dependable service, Jojo is committed to delivering an exceptional experience on every project.\n\nPassionate about building relationships within the local community and collaborating with fellow professionals, Jojo believes great photography is about more than beautiful images—it's about preserving memories, elevating brands, and telling stories that matter.",
    image: "/images/businesses/jojo-amicone-soflo-living-media.png",
    imageAlt:
      "Jojo Amicone, owner and lead photographer of SoFlo Living Media, holding a professional camera",
    imagePresentation: "portrait",
    phone: "(561) 696-2073",
    email: "jojo@soflolivingmedia.com",
    websiteUrl: "https://soflolivingmedia.com",
    bookingUrl:
      "https://portal.spiro.media/order/sflm/soflo-living-media-order-page",
    primaryCtaLabel: "Book a Shoot",
    primaryCtaUrl:
      "https://portal.spiro.media/order/sflm/soflo-living-media-order-page",
    serviceArea: "Pompano Beach & South Florida",
    isSponsored: true,
    meta: ["Jojo Amicone", "Real Estate & Drone Photography"],
    seoTitle: "SoFlo Living Media | Affordable Pompano",
    seoDescription:
      "Book Jojo Amicone of SoFlo Living Media for real estate photography, cinematic property videos, and FAA-certified drone photography in Pompano Beach and South Florida.",
  },
  {
    id: "atlantic-title-pompano",
    slug: "atlantic-title-pompano",
    name: "Atlantic Title & Closing",
    type: "business",
    category: "Title Companies",
    categoryId: "title",
    plan: "standard",
    shortDescription:
      "Broward County title and closing services for buyers, sellers, and relocators moving to Pompano Beach.",
    fullDescription:
      "Atlantic Title & Closing supports residential and commercial closings across Broward County with local examiners who know Pompano flood zones, HOA requirements, and snowbird purchase timelines. Standard business listings include a dedicated profile page, category placement in the Local Businesses directory, and direct contact links for phone, email, and website.",
    image: "/images/guides/suburban-neighborhood.jpg",
    imageAlt: "Professional office building in a South Florida business district",
    phone: "(954) 555-0195",
    primaryCtaLabel: "Contact Office",
    primaryCtaUrl: "mailto:hello@affordablepompano.com?subject=Atlantic%20Title%20inquiry",
    address: "400 E Atlantic Blvd, Pompano Beach, FL 33060",
    serviceArea: "Pompano Beach & Broward County",
    mapsUrl: "https://maps.google.com/?q=Atlantic+Blvd+Pompano+Beach+FL",
    hours: "Mon–Fri 8:30am–5:30pm",
    isSponsored: true,
    isDemo: true,
    meta: ["Residential & Commercial"],
  },
];
