"use client";

import type { DirectoryListing } from "@/lib/directory";
import { directoryPath, getListingActions } from "@/lib/directory";
import { SITE_URL } from "@/lib/seo";
import Link from "next/link";

type ListingActionButtonsProps = {
  listing: DirectoryListing;
  compact?: boolean;
  onDark?: boolean;
};

async function shareListing(listing: DirectoryListing) {
  const path = directoryPath(listing.type, listing.slug);
  const url = `${SITE_URL}${path}`;
  const title = listing.headline ?? listing.name;
  const text = listing.shortDescription;

  try {
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ title, text, url });
      return;
    }
  } catch {
    // User cancelled or share failed — fall through to clipboard when possible
  }

  try {
    await navigator.clipboard.writeText(url);
  } catch {
    window.prompt("Copy this link to share:", url);
  }
}

export default function ListingActionButtons({
  listing,
  compact = false,
  onDark = false,
}: ListingActionButtonsProps) {
  const actions = getListingActions(listing);

  if (actions.length === 0) return null;

  const btnClass = compact
    ? "inline-flex items-center justify-center rounded-sm px-3.5 py-2 text-xs font-semibold sm:px-4 sm:text-sm"
    : "inline-flex items-center justify-center rounded-sm px-4 py-2.5 text-sm font-semibold";

  return (
    <div className="mt-auto flex flex-wrap gap-2 pt-3">
      {actions.map((action) => {
        const className = `${btnClass} ${
          action.primary
            ? "bg-coral font-bold tracking-wide text-cream shadow-sm transition-colors hover:bg-coral-light"
            : onDark
              ? "border border-cream/60 bg-cream text-navy hover:bg-white"
              : action.key === "phone" ||
                action.key === "website" ||
                action.key === "contact"
              ? "border border-teal/25 bg-white/60 text-teal transition-colors hover:border-teal hover:bg-teal hover:text-cream"
              : "border border-sand-dark/60 text-navy/70 transition-colors hover:border-teal hover:text-teal"
        }`;

        if (action.behavior === "share") {
          return (
            <button
              key={action.key}
              type="button"
              onClick={() => {
                void shareListing(listing);
              }}
              className={className}
            >
              {action.label}
            </button>
          );
        }

        const isInternal = action.href.startsWith("/");
        const isAppLink =
          action.href.startsWith("tel:") || action.href.startsWith("mailto:");

        if (isInternal) {
          return (
            <Link key={action.key} href={action.href} className={className}>
              {action.label}
            </Link>
          );
        }

        return (
          <a
            key={action.key}
            href={action.href}
            target={isAppLink ? undefined : "_blank"}
            rel={isAppLink ? undefined : "noopener noreferrer"}
            className={className}
          >
            {action.label}
          </a>
        );
      })}
    </div>
  );
}
