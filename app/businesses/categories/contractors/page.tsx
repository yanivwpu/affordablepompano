import Breadcrumbs from "@/components/Breadcrumbs";
import HubDirectorySection from "@/components/hub/HubDirectorySection";
import HubFeaturedSection from "@/components/hub/HubFeaturedSection";
import SpecialtyFilterNav from "@/components/hub/SpecialtyFilterNav";
import {
  contractorsCategoryId,
  contractorsCategoryPath,
  filterBusinessListings,
  resolveBusinessDirectoryFilter,
} from "@/lib/directory/categoryFilter";
import { getPublicBusinessListings } from "@/lib/directory/profiles";
import { createPageMetadata } from "@/lib/seo";

const description =
  "From beautiful kitchen renovations to complete home improvements, explore local contractors and specialists serving Pompano Beach and surrounding communities. Discover their services, explore their work and connect directly with businesses that can help bring your ideas to life.";

export const metadata = createPageMetadata({
  title: "General Contractors in Pompano Beach",
  description,
  path: contractorsCategoryPath,
});

export default async function ContractorsCategoryPage({
  searchParams,
}: {
  searchParams: Promise<{ specialty?: string | string[] }>;
}) {
  const { specialty } = await searchParams;
  const filter = resolveBusinessDirectoryFilter({ category: contractorsCategoryId, specialty });
  const listings = filterBusinessListings(await getPublicBusinessListings(), filter);
  const featured = listings.some((listing) => listing.plan === "featured");

  return (
    <>
      <header className="border-b border-sand-dark/40 bg-cream">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6 sm:pb-16 lg:px-8">
          <Breadcrumbs items={[
            { label: "Home", href: "/" },
            { label: "Local Businesses", href: "/businesses" },
            { label: "General Contractors" },
          ]} />
          <h1 className="font-display mt-10 text-4xl font-medium text-navy sm:text-5xl">General Contractors</h1>
          <p className="font-display mt-4 text-2xl text-teal">Find the Right Professionals for Your Next Home Project</p>
          <p className="mt-4 max-w-2xl leading-relaxed text-navy/80">{description}</p>
        </div>
      </header>

      {featured && (
        <HubFeaturedSection
          listings={listings}
          title="Featured General Contractors"
          description="Promoted businesses with dedicated profiles and direct contact links."
          advertisePackageId="featured-business"
        />
      )}

      <HubDirectorySection
        listings={listings}
        title="Browse Contractors by Specialty"
        advertisePackageId="business-listing"
        emptyLabel={featured ? "More listings will appear here as contractors join." : "Contractor listings will appear here as businesses join."}
        filterNav={
          <SpecialtyFilterNav
            categoryId={contractorsCategoryId}
            specialties={filter.category?.specialties ?? []}
            selectedSpecialtyId={filter.specialtyId}
          />
        }
      />
    </>
  );
}
