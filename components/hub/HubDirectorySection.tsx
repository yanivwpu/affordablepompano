import DirectoryListingCard from "@/components/DirectoryListingCard";
import HubSectionHeader from "@/components/hub/HubSectionHeader";
import HubSectionShell from "@/components/hub/HubSectionShell";
import Link from "next/link";
import { directoryListingGridClass } from "@/lib/hubLayout";
import { sortListings, type DirectoryListing } from "@/lib/directory";
import type { ReactNode } from "react";

type HubDirectorySectionProps = {
  listings: DirectoryListing[];
  title?: string;
  description?: string;
  eyebrow?: string;
  advertisePackageId: string;
  id?: string;
  showActions?: boolean;
  emptyLabel?: string;
  /** When true, featured partners stay in this grid (used for filtered views). */
  includeFeatured?: boolean;
  filterLabel?: string;
  clearFilterHref?: string;
  /** Specialty chips or other filters rendered under the header */
  filterNav?: ReactNode;
};

export default function HubDirectorySection({
  listings,
  title = "Directory",
  description = "Browse partner listings with dedicated profile pages and direct contact links.",
  eyebrow = "Full Directory",
  advertisePackageId,
  id = "directory-listings",
  showActions = false,
  emptyLabel = "Directory listings appear here as partners join.",
  includeFeatured = false,
  filterLabel,
  clearFilterHref,
  filterNav,
}: HubDirectorySectionProps) {
  const visible = sortListings(listings).filter(
    (l) => includeFeatured || l.plan !== "featured",
  );
  const showFilterBar = Boolean(filterLabel && clearFilterHref);

  if (visible.length === 0 && !showFilterBar && !filterNav) return null;

  return (
    <HubSectionShell id={id} variant="directory">
      <HubSectionHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
      />

      {showFilterBar && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-teal/20 bg-teal/5 px-4 py-3">
          <p className="text-sm text-navy/75">
            Showing{" "}
            <span className="font-semibold text-navy">{filterLabel}</span>
          </p>
          <Link
            href={clearFilterHref!}
            className="text-sm font-semibold text-teal transition-colors hover:text-teal-light"
          >
            Clear filter
          </Link>
        </div>
      )}

      {filterNav}

      {visible.length === 0 ? (
        <aside className="rounded-sm border border-dashed border-sand-dark/50 bg-cream/60 px-6 py-12 text-center">
          <p className="text-sm leading-relaxed text-navy/60">{emptyLabel}</p>
        </aside>
      ) : (
        <div className={directoryListingGridClass()}>
          {visible.map((listing) => (
            <DirectoryListingCard
              key={listing.id}
              listing={listing}
              showActions={showActions}
            />
          ))}
        </div>
      )}

      <p className="mt-10 text-center">
        <Link
          href={`/advertise?package=${advertisePackageId}#packages`}
          className="text-sm font-semibold text-coral transition-colors hover:text-coral-light"
        >
          Join the directory &rarr;
        </Link>
      </p>
    </HubSectionShell>
  );
}
