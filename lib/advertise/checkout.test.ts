import { describe, expect, it, vi } from "vitest";
import {
  CHECKOUT_PACKAGE_IDS,
  getPackageCheckoutConfig,
  resolveCheckoutPackageId,
} from "@/lib/advertise/checkout";

describe("package checkout config", () => {
  it("resolves canonical and aliased package ids", () => {
    expect(resolveCheckoutPackageId("featured-business")).toBe(
      "featured-business",
    );
    expect(resolveCheckoutPackageId("standard")).toBeNull();
    expect(resolveCheckoutPackageId("business-listing")).toBe(
      "business-listing",
    );
    expect(resolveCheckoutPackageId("not-real")).toBeNull();
    expect(resolveCheckoutPackageId(undefined)).toBeNull();
  });

  it("builds onboarding paths with directory + package", () => {
    for (const id of CHECKOUT_PACKAGE_IDS) {
      const config = getPackageCheckoutConfig(id);
      expect(config).not.toBeNull();
      expect(config!.onboardingPath).toBe(
        `/business-onboarding?directory=affordable-pompano&package=${id}`,
      );
      expect(config!.ctaLabel.length).toBeGreaterThan(0);
      expect(config!.displayName.length).toBeGreaterThan(0);
    }
  });

  it("disables checkout when payment link env is missing", () => {
    const config = getPackageCheckoutConfig("featured-business");
    expect(config).not.toBeNull();
    // Without env configured in test, link should be null / inactive
    if (!process.env.NEXT_PUBLIC_STRIPE_LINK_FEATURED_BUSINESS) {
      expect(config!.paymentLink).toBeNull();
      expect(config!.active).toBe(false);
    }
  });

  it("pauses only newsletter sales with configured links and preserves onboarding", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_STRIPE_LINK_NEWSLETTER_SPOTLIGHT", "https://example.test/newsletter");
    vi.stubEnv("NEXT_PUBLIC_STRIPE_LINK_FEATURED_BUSINESS", "https://example.test/featured");
    vi.stubEnv("NEXT_PUBLIC_STRIPE_LINK_HOMEPAGE_SPOTLIGHT", "https://example.test/homepage");
    try {
      const { getPackageCheckoutConfig: readConfig } = await import("@/lib/advertise/checkout");
      expect(readConfig("newsletter-spotlight")).toMatchObject({
        active: false,
        paymentLink: null,
        inactiveCtaLabel: "Coming soon",
        onboardingPath: "/business-onboarding?directory=affordable-pompano&package=newsletter-spotlight",
      });
      expect(readConfig("featured-business")).toMatchObject({
        active: true, paymentLink: "https://example.test/featured", ctaLabel: "Become Featured",
      });
      expect(readConfig("homepage-spotlight")).toMatchObject({
        active: true, paymentLink: "https://example.test/homepage", ctaLabel: "Reserve Spotlight",
      });
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it("includes category leader availability note", () => {
    const config = getPackageCheckoutConfig("category-leader");
    expect(config?.availabilityNote).toMatch(/availability/i);
  });
});
