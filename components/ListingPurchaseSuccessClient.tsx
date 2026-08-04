"use client";

import { trackEvent } from "@/lib/analytics";
import Link from "next/link";

export default function ListingPurchaseSuccessClient({
  packageId,
  packageLabel,
  priceDisplay,
  onboardingHref,
}: {
  packageId: string | null;
  packageLabel: string | null;
  priceDisplay: string | null;
  onboardingHref: string;
}) {
  const hasPackage = Boolean(packageId && packageLabel);

  return (
    <div className="rounded-sm border border-sand-dark/50 bg-cream p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-teal">
        Affordable Pompano
      </p>
      <h1 className="font-display mt-2 text-3xl font-medium text-navy sm:text-4xl">
        Thank you for choosing Affordable Pompano
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-navy/75 sm:text-base">
        {hasPackage
          ? "Thank you for choosing Affordable Pompano. If your payment was completed successfully, please complete your business profile so our team can begin reviewing and building your page."
          : "Thank you for your interest in Affordable Pompano. If your payment was completed successfully, choose your package below or continue to business onboarding."}
      </p>

      {hasPackage ? (
        <dl className="mt-6 space-y-2 text-sm text-navy">
          <div className="flex flex-wrap gap-2">
            <dt className="font-semibold">Selected package:</dt>
            <dd>{packageLabel}</dd>
          </div>
          {priceDisplay ? (
            <div className="flex flex-wrap gap-2">
              <dt className="font-semibold">Package rate:</dt>
              <dd>{priceDisplay}</dd>
            </div>
          ) : null}
        </dl>
      ) : (
        <p className="mt-6 text-sm text-navy/65">
          We could not identify a specific package from this link. You can still
          continue, or return to the packages page to choose one.
        </p>
      )}

      <p className="mt-6 text-sm leading-relaxed text-navy/65">
        Next step: complete your business information. Our team reviews every
        submission before publication.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          href={onboardingHref}
          className="inline-flex items-center justify-center rounded-sm bg-coral px-6 py-3 text-sm font-bold tracking-wide text-cream shadow-sm transition-colors hover:bg-coral-light"
          onClick={() => {
            trackEvent("listing_onboarding_start", {
              package_id: packageId ?? "unspecified",
              source: "purchase_success",
            });
          }}
        >
          Complete My Business Profile
        </Link>
        <Link
          href={hasPackage ? "/" : "/advertise#packages"}
          className="inline-flex items-center justify-center rounded-sm border border-sand-dark px-5 py-3 text-sm font-medium text-navy transition-colors hover:border-teal"
        >
          {hasPackage ? "Return to Affordable Pompano" : "See packages"}
        </Link>
      </div>
    </div>
  );
}
