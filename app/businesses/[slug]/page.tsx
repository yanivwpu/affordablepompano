import DirectoryListingDetail from "@/components/DirectoryListingDetail";
import { getListingBySlug } from "@/lib/directory";
import { getPublicBusinessListings } from "@/lib/directory/profiles";
import { cache } from "react";
import { createListingMetadata } from "@/lib/directory/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type BusinessListingPageProps = {
  params: Promise<{ slug: string }>;
};

// Managed profiles can be published or withdrawn without a new deployment.
export const dynamic = "force-dynamic";

const lookupBusiness = cache(async (slug: string) => {
  const existing = getListingBySlug("business", slug);
  if (existing) return existing;

  return (await getPublicBusinessListings()).find((listing) => listing.slug === slug);
});

export async function generateMetadata({
  params,
}: BusinessListingPageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = await lookupBusiness(slug);
  if (!listing) return {};

  return createListingMetadata(listing);
}

export default async function BusinessListingPage({
  params,
}: BusinessListingPageProps) {
  const { slug } = await params;
  const listing = await lookupBusiness(slug);
  if (!listing) notFound();

  return (
    <DirectoryListingDetail
      listing={listing}
      sectionLabel="Local Businesses"
      sectionPath="/businesses"
      claimPackageId="business-listing"
    />
  );
}
