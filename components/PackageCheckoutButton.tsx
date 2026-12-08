"use client";

import { trackEvent } from "@/lib/analytics";
import type { PackageCheckoutConfig } from "@/lib/advertise/checkout";

type PackageCheckoutButtonProps = {
  config: PackageCheckoutConfig;
  className?: string;
  /** Visual variant for newsletter card */
  variant?: "primary" | "outline";
};

export default function PackageCheckoutButton({
  config,
  className,
  variant = "primary",
}: PackageCheckoutButtonProps) {
  const basePrimary =
    "inline-flex w-full items-center justify-center rounded-sm bg-coral px-4 py-2.5 text-sm font-bold tracking-wide text-cream shadow-sm transition-colors hover:bg-coral-light";
  const baseOutline =
    "inline-flex items-center justify-center rounded-sm border-2 border-teal/30 bg-cream px-4 py-2.5 text-sm font-semibold text-teal transition-colors hover:border-teal hover:bg-teal hover:text-cream";
  const disabledClass =
    "inline-flex w-full cursor-not-allowed items-center justify-center rounded-sm border border-sand-dark/60 bg-sand/40 px-4 py-2.5 text-sm font-semibold text-navy/45";

  if (!config.active || !config.paymentLink) {
    return (
      <span className={className ?? disabledClass} role="status">
        {config.inactiveCtaLabel ?? "Contact us to get started"}
      </span>
    );
  }

  return (
    <a
      href={config.paymentLink}
      className={
        className ?? (variant === "outline" ? baseOutline : basePrimary)
      }
      onClick={() => {
        trackEvent("listing_package_checkout_click", {
          package_id: config.packageId,
          package_name: config.displayName,
          price_display: config.priceDisplay,
        });
      }}
    >
      {config.ctaLabel}
    </a>
  );
}
