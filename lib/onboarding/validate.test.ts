import { describe, expect, it } from "vitest";
import {
  getDirectoryConfig,
  isValidDirectoryId,
  resolveDirectoryPackageId,
} from "@/lib/directories";
import {
  isValidEmail,
  isValidHttpUrl,
  validateOnboardingPayload,
} from "@/lib/onboarding/validate";

const basePayload = {
  website: "",
  directoryId: "affordable-pompano",
  packageId: "featured-business",
  paymentEmail: "pay@example.com",
  contact: {
    name: "Sam Owner",
    email: "sam@example.com",
    phone: "9545551212",
  },
  business: {
    name: "Coastal Coffee",
    city: "Pompano Beach",
    state: "FL",
  },
  category: {
    primaryCategoryId: "photography",
    specialtyIds: ["drone"],
  },
  content: {
    fullDescription: "We shoot drone and real estate photography in Pompano.",
  },
  services: [{ name: "Drone packages", description: "Aerial stills" }],
  faqs: [],
  cta: { primaryCta: "Call Now" },
  social: {},
  hours: { byAppointmentOnly: true, schedule: [] },
  media: {
    logo: {
      url: "https://res.cloudinary.com/demo/image/upload/v1/logo.png",
      publicId: "logo",
    },
    gallery: [],
  },
  packageDetails: {},
  seoAuthorization: true,
  publishingAuthorization: true,
  clientSubmitToken: "test-token-1",
};

describe("directory configuration", () => {
  it("defaults to affordable-pompano", () => {
    const directory = getDirectoryConfig(undefined);
    expect(directory.id).toBe("affordable-pompano");
    expect(directory.brandName).toBe("Affordable Pompano");
  });

  it("validates directory ids", () => {
    expect(isValidDirectoryId("affordable-pompano")).toBe(true);
    expect(isValidDirectoryId("whachatcrm")).toBe(false);
  });

  it("resolves valid packages and aliases", () => {
    const directory = getDirectoryConfig("affordable-pompano");
    expect(resolveDirectoryPackageId(directory, "featured-business")).toEqual({
      packageId: "featured-business",
      packageLabel: "Featured Business Listing",
      isSpecified: true,
    });
    expect(resolveDirectoryPackageId(directory, "standard").packageId).toBe(
      "business-listing",
    );
  });

  it("falls back for invalid packages", () => {
    const directory = getDirectoryConfig("affordable-pompano");
    const resolved = resolveDirectoryPackageId(directory, "not-a-package");
    expect(resolved.isSpecified).toBe(false);
    expect(resolved.packageLabel).toBe("Package not specified");
  });
});

describe("validation helpers", () => {
  it("checks emails and urls", () => {
    expect(isValidEmail("a@b.com")).toBe(true);
    expect(isValidEmail("bad")).toBe(false);
    expect(isValidHttpUrl("https://example.com")).toBe(true);
    expect(isValidHttpUrl("ftp://example.com")).toBe(false);
  });
});

describe("validateOnboardingPayload", () => {
  it("accepts a valid final payload", () => {
    const result = validateOnboardingPayload(basePayload, "final");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.business.name).toBe("Coastal Coffee");
      expect(result.data.category.specialtyIds).toContain("drone");
      expect(result.packageLabel).toContain("Featured");
    }
  });

  it("rejects invalid specialty for category", () => {
    const result = validateOnboardingPayload(
      {
        ...basePayload,
        category: {
          primaryCategoryId: "photography",
          specialtyIds: ["does-not-exist"],
        },
      },
      "final",
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.category.specialtyIds).toEqual([]);
    }
  });

  it("requires publishing authorization on final submit", () => {
    const result = validateOnboardingPayload(
      { ...basePayload, publishingAuthorization: false },
      "final",
    );
    expect(result.ok).toBe(false);
  });

  it("requires logo on final submit", () => {
    const result = validateOnboardingPayload(
      {
        ...basePayload,
        media: { logo: null, gallery: [] },
      },
      "final",
    );
    expect(result.ok).toBe(false);
  });

  it("rejects invalid urls", () => {
    const result = validateOnboardingPayload(
      {
        ...basePayload,
        business: { ...basePayload.business, website: "not-a-url" },
      },
      "final",
    );
    expect(result.ok).toBe(false);
  });

  it("honeypot soft-succeeds structure", () => {
    const result = validateOnboardingPayload(
      { ...basePayload, website: "http://spam.test" },
      "final",
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.honeypotTriggered).toBe(true);
  });

  it("allows incomplete drafts", () => {
    const result = validateOnboardingPayload(
      {
        website: "",
        directoryId: "affordable-pompano",
        packageId: "business-listing",
        contact: { name: "A", email: "", phone: "" },
        business: { name: "" },
        category: { primaryCategoryId: "", specialtyIds: [] },
        content: { fullDescription: "" },
        services: [],
        faqs: [],
        cta: {},
        social: {},
        hours: { byAppointmentOnly: false, schedule: [] },
        media: { gallery: [] },
        packageDetails: {},
        seoAuthorization: false,
        publishingAuthorization: false,
      },
      "draft",
    );
    expect(result.ok).toBe(true);
  });

  it("requires category-leader acknowledgment", () => {
    const result = validateOnboardingPayload(
      {
        ...basePayload,
        packageId: "category-leader",
        packageDetails: { categoryLeaderAcknowledged: false },
      },
      "final",
    );
    expect(result.ok).toBe(false);
  });
});

describe("package-specific visibility helpers", () => {
  it("directory packages include all canonical ids", () => {
    const directory = getDirectoryConfig("affordable-pompano");
    const ids = directory.supportedPackages.map((p) => p.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        "business-listing",
        "featured-business",
        "homepage-spotlight",
        "featured-realtor",
        "category-leader",
        "newsletter-spotlight",
      ]),
    );
  });
});
