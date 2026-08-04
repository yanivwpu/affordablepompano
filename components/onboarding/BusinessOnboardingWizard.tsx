"use client";

import {
  Field,
  MediaUploadField,
  inputClass,
} from "@/components/onboarding/fields";
import {
  createInitialFormState,
  formStateToPayload,
  type OnboardingFormState,
} from "@/components/onboarding/formState";
import type { DirectoryConfig } from "@/lib/directories/types";
import { fillDirectoryCopy } from "@/lib/directories/copy";
import { HoneypotField } from "@/lib/inquiries/client";
import {
  ONBOARDING_ERROR_MESSAGE,
  ONBOARDING_STEPS,
  PRIMARY_CTA_OPTIONS,
  type MediaAsset,
} from "@/lib/onboarding/types";
import { useMemo, useState } from "react";

const SOCIAL_OPTIONS = [
  { id: "facebook", label: "Facebook" },
  { id: "instagram", label: "Instagram" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "tiktok", label: "TikTok" },
  { id: "youtube", label: "YouTube" },
  { id: "x", label: "X" },
  { id: "pinterest", label: "Pinterest" },
] as const;

/** Concise nav labels; full accessible names stay in ONBOARDING_STEPS. */
const STEP_NAV_LABELS: Record<(typeof ONBOARDING_STEPS)[number]["id"], string> =
  {
    welcome: "Welcome",
    business: "Business",
    category: "Category",
    story: "Story",
    contact: "Contact",
    media: "Photos",
    package: "Package",
    review: "Review",
    submit: "Submit",
  };

function StepHeading({
  title,
  helper,
}: {
  title: string;
  helper?: string;
}) {
  return (
    <div className="mb-1">
      <h2 className="font-display text-xl text-navy sm:text-2xl">{title}</h2>
      {helper ? (
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-navy/65">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

type SuccessInfo = {
  submissionReference: string;
  businessName: string;
  packageLabel: string;
  contactEmail: string;
  message: string;
};

function validateStep(
  step: number,
  state: OnboardingFormState,
  directory: DirectoryConfig,
): string | null {
  switch (step) {
    case 0:
      if (!state.contact.name.trim()) return "Contact name is required.";
      if (!state.contact.email.trim()) return "Contact email is required.";
      if (!state.contact.phone.trim()) return "Contact phone is required.";
      if (!state.packageId) return "Please select a package.";
      return null;
    case 1:
      if (!state.business.name.trim()) return "Business name is required.";
      return null;
    case 2:
      if (!state.primaryCategoryId) return "Please choose a primary category.";
      return null;
    case 3:
      if (!state.content.fullDescription.trim()) {
        return "Full business description is required.";
      }
      return null;
    case 5:
      if (!state.logo) return "Business logo is required.";
      return null;
    case 6:
      if (
        state.packageId === "category-leader" &&
        !state.packageDetails.categoryLeaderAcknowledged
      ) {
        return directory.copy.categoryLeaderAcknowledgmentText;
      }
      return null;
    case 7:
      if (!state.publishingAuthorization) {
        return "Publishing confirmation is required.";
      }
      return null;
    default:
      return null;
  }
}

export default function BusinessOnboardingWizard({
  directory,
  initialPackageId,
  initialPackageLabel,
  packageSpecified,
}: {
  directory: DirectoryConfig;
  initialPackageId: string;
  initialPackageLabel: string;
  packageSpecified: boolean;
}) {
  const [step, setStep] = useState(0);
  const [state, setState] = useState(() =>
    createInitialFormState(directory, initialPackageId),
  );
  const [draftId, setDraftId] = useState<string | null>(null);
  const [draftReference, setDraftReference] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [savingDraft, setSavingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<SuccessInfo | null>(null);
  const [categoryQuery, setCategoryQuery] = useState("");

  const packageLabel = useMemo(() => {
    const pkg = directory.supportedPackages.find((p) => p.id === state.packageId);
    return pkg?.label ?? directory.copy.packageNotSpecified;
  }, [directory, state.packageId]);

  const selectedCategory = directory.categories.find(
    (c) => c.id === state.primaryCategoryId,
  );

  const filteredCategories = directory.categories.filter((c) => {
    if (!categoryQuery.trim()) return true;
    const q = categoryQuery.toLowerCase();
    return (
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  });

  const showRealtor =
    state.packageId === "featured-realtor" ||
    state.primaryCategoryId === "real-estate";
  const showFeatured = state.packageId === "featured-business";
  const showHomepage = state.packageId === "homepage-spotlight";
  const showCategoryLeader = state.packageId === "category-leader";
  const showNewsletter = state.packageId === "newsletter-spotlight";
  const showPackageStep =
    showRealtor ||
    showFeatured ||
    showHomepage ||
    showCategoryLeader ||
    showNewsletter;

  const progress = ((step + 1) / ONBOARDING_STEPS.length) * 100;

  async function persistDraft() {
    setSavingDraft(true);
    try {
      const payload = {
        ...formStateToPayload(state),
        action: draftId ? "update-draft" : "draft",
        id: draftId ?? undefined,
      };
      const response = await fetch("/api/business-onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        id?: string;
        submissionReference?: string;
        error?: string;
      } | null;
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error || "Could not save draft");
      }
      if (data.id) setDraftId(data.id);
      if (data.submissionReference) setDraftReference(data.submissionReference);
    } finally {
      setSavingDraft(false);
    }
  }

  async function goNext() {
    const err = validateStep(step, state, directory);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    try {
      await persistDraft();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save progress.");
      return;
    }

    setStep((prev) => Math.min(prev + 1, ONBOARDING_STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setError("");
    setStep((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitFinal() {
    const err = validateStep(7, state, directory);
    if (err) {
      setError(err);
      return;
    }
    if (!state.logo) {
      setError("Business logo is required.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        ...formStateToPayload(state),
        action: "submit",
        id: draftId ?? undefined,
      };
      const response = await fetch("/api/business-onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
        submissionReference?: string;
        businessName?: string;
        packageLabel?: string;
        contactEmail?: string;
      } | null;
      if (!response.ok || !data?.ok) {
        setError(data?.error || ONBOARDING_ERROR_MESSAGE);
        return;
      }
      setSuccess({
        submissionReference: data.submissionReference || draftReference || "",
        businessName: data.businessName || state.business.name,
        packageLabel: data.packageLabel || packageLabel,
        contactEmail: data.contactEmail || state.contact.email,
        message: data.message || "Thank you! We received your business information.",
      });
      setStep(ONBOARDING_STEPS.length - 1);
    } catch {
      setError(ONBOARDING_ERROR_MESSAGE);
    } finally {
      setSubmitting(false);
    }
  }

  function setDetail(key: string, value: string | boolean | MediaAsset | null) {
    setState((prev) => ({
      ...prev,
      packageDetails: { ...prev.packageDetails, [key]: value },
    }));
  }

  if (success && step === ONBOARDING_STEPS.length - 1) {
    return (
      <div className="rounded-sm border border-teal/30 bg-teal/10 px-6 py-8 sm:px-8">
        <h2 className="font-display text-3xl text-navy">
          {directory.copy.successTitle}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-navy/75 sm:text-base">
          {fillDirectoryCopy(directory.copy.successBodyTemplate, {
            brandName: directory.brandName,
          })}
        </p>
        <dl className="mt-6 space-y-2 text-sm text-navy">
          <div className="flex flex-wrap gap-2">
            <dt className="font-semibold">Reference:</dt>
            <dd>{success.submissionReference}</dd>
          </div>
          <div className="flex flex-wrap gap-2">
            <dt className="font-semibold">Business:</dt>
            <dd>{success.businessName}</dd>
          </div>
          <div className="flex flex-wrap gap-2">
            <dt className="font-semibold">Package:</dt>
            <dd>{success.packageLabel}</dd>
          </div>
          <div className="flex flex-wrap gap-2">
            <dt className="font-semibold">Contact email:</dt>
            <dd>{success.contactEmail}</dd>
          </div>
          <div className="flex flex-wrap gap-2">
            <dt className="font-semibold">Next step:</dt>
            <dd>Our team reviews your submission and follows up if needed.</dd>
          </div>
        </dl>
        {success.message.includes("notification") ? (
          <p className="mt-4 text-sm text-navy/70">{success.message}</p>
        ) : null}
      </div>
    );
  }

  const currentStepMeta = ONBOARDING_STEPS[step]!;
  const isReview = currentStepMeta.id === "review";
  const isSubmit = currentStepMeta.id === "submit";

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="rounded-sm border border-sand-dark/50 bg-cream p-5 sm:p-6 lg:p-7">
        <h1 className="font-display max-w-3xl text-2xl text-navy sm:text-3xl">
          {fillDirectoryCopy(directory.copy.onboardingTitleTemplate, {
            brandName: directory.brandName,
          })}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/70 sm:text-base">
          {directory.copy.onboardingSubtitle}
        </p>
        <p className="mt-4 text-sm text-navy/80">
          Selected package:{" "}
          <span className="font-medium text-teal">{packageLabel}</span>
        </p>
        <p className="mt-1 text-xs text-navy/55">{directory.copy.paymentNote}</p>
        {draftReference ? (
          <p className="mt-3 text-xs text-navy/55">
            Draft saved · Reference {draftReference}
          </p>
        ) : null}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-3 text-xs text-navy/60">
          <span>
            Step {step + 1} of {ONBOARDING_STEPS.length}
            <span className="hidden sm:inline">
              : {currentStepMeta.name}
            </span>
          </span>
          <span className="tabular-nums">{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-sand sm:h-2">
          <div
            className="h-full rounded-full bg-teal transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <nav
          aria-label="Onboarding steps"
          className="mt-3 -mx-1 overflow-x-auto px-1 sm:hidden"
        >
          <ol className="flex w-max min-w-full gap-1">
            {ONBOARDING_STEPS.map((s) => {
              const active = s.id === currentStepMeta.id;
              return (
                <li key={s.id}>
                  <span
                    title={s.name}
                    aria-label={s.name}
                    aria-current={active ? "step" : undefined}
                    className={`block whitespace-nowrap rounded-sm px-2.5 py-1 text-[11px] ${
                      active
                        ? "bg-navy text-cream"
                        : "bg-cream text-navy/55"
                    }`}
                  >
                    {STEP_NAV_LABELS[s.id]}
                  </span>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Tablet/desktop: even distribution, no horizontal scrollbar */}
        <nav
          aria-label="Onboarding steps"
          className="mt-3 hidden sm:block"
        >
          <ol className="grid grid-cols-3 gap-1.5 md:grid-cols-5 lg:grid-cols-9">
            {ONBOARDING_STEPS.map((s) => {
              const active = s.id === currentStepMeta.id;
              return (
                <li key={s.id} className="min-w-0">
                  <span
                    title={s.name}
                    aria-label={s.name}
                    aria-current={active ? "step" : undefined}
                    className={`flex h-full min-h-[2rem] items-center justify-center rounded-sm px-1 py-1.5 text-center text-[10px] leading-tight md:text-[11px] lg:px-1.5 lg:text-xs ${
                      active
                        ? "bg-navy font-medium text-cream"
                        : "bg-cream text-navy/55"
                    }`}
                  >
                    <span aria-hidden="true" className="truncate lg:hidden">
                      {STEP_NAV_LABELS[s.id]}
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden max-w-full truncate lg:inline"
                    >
                      {s.name}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-sm border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-navy"
        >
          {error}
        </div>
      ) : null}

      <div className="rounded-sm border border-sand-dark/50 bg-cream p-5 sm:p-7 lg:p-8">
        <HoneypotField
          id="onboarding-website"
          value={state.website}
          onChange={(value) => setState((prev) => ({ ...prev, website: value }))}
        />

        {currentStepMeta.id === "welcome" ? (
          <div className="space-y-4">
            <StepHeading
              title="Welcome"
              helper="Confirm your package and contact details so we can reach you about your listing."
            />
            <div className="max-w-xl space-y-4">
            <Field label="Package" htmlFor="package" required>
              <select
                id="package"
                className={inputClass}
                value={state.packageId}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, packageId: e.target.value }))
                }
              >
                {!packageSpecified && !state.packageId ? (
                  <option value="">Select a package</option>
                ) : null}
                {directory.supportedPackages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.label}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Payment email" htmlFor="pay-email">
                <input
                  id="pay-email"
                  type="email"
                  className={inputClass}
                  value={state.paymentEmail}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      paymentEmail: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field
                label="Stripe receipt / payment reference"
                htmlFor="pay-ref"
                hint="Optional"
              >
                <input
                  id="pay-ref"
                  className={inputClass}
                  value={state.paymentReference}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      paymentReference: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="Contact name" htmlFor="c-name" required>
                <input
                  id="c-name"
                  className={inputClass}
                  value={state.contact.name}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, name: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Job title" htmlFor="c-title" hint="Optional">
                <input
                  id="c-title"
                  className={inputClass}
                  value={state.contact.jobTitle}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, jobTitle: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Contact email" htmlFor="c-email" required>
                <input
                  id="c-email"
                  type="email"
                  className={inputClass}
                  value={state.contact.email}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, email: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Contact phone" htmlFor="c-phone" required>
                <input
                  id="c-phone"
                  type="tel"
                  className={inputClass}
                  value={state.contact.phone}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, phone: e.target.value },
                    }))
                  }
                />
              </Field>
            </div>
            </div>
          </div>
        ) : null}

        {currentStepMeta.id === "business" ? (
          <div className="space-y-4">
            <StepHeading
              title="Tell us about your business"
              helper="Share the essential information customers need to find and contact you."
            />
            <Field label="Business name" htmlFor="b-name" required>
              <input
                id="b-name"
                className={inputClass}
                value={state.business.name}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    business: { ...prev.business, name: e.target.value },
                  }))
                }
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["legalName", "Legal business name", false],
                  ["email", "Business email", false],
                  ["phone", "Business phone", false],
                  ["website", "Website", false],
                  ["yearEstablished", "Year established", false],
                  ["languages", "Languages spoken", false],
                ] as const
              ).map(([key, label]) => (
                <Field key={key} label={label} htmlFor={`b-${key}`}>
                  <input
                    id={`b-${key}`}
                    className={inputClass}
                    value={String(state.business[key] ?? "")}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        business: { ...prev.business, [key]: e.target.value },
                      }))
                    }
                  />
                </Field>
              ))}
            </div>
            <label className="flex items-start gap-2 text-sm text-navy/80">
              <input
                type="checkbox"
                className="mt-1"
                checked={state.business.hideStreetAddress}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    business: {
                      ...prev.business,
                      hideStreetAddress: e.target.checked,
                    },
                  }))
                }
              />
              <span>
                We serve customers throughout an area and do not want a street
                address displayed.
              </span>
            </label>
            {!state.business.hideStreetAddress ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Street address" htmlFor="b-street">
                    <input
                      id="b-street"
                      className={inputClass}
                      value={state.business.street}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          business: { ...prev.business, street: e.target.value },
                        }))
                      }
                    />
                  </Field>
                </div>
                <Field label="Suite / unit" htmlFor="b-suite">
                  <input
                    id="b-suite"
                    className={inputClass}
                    value={state.business.suite}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        business: { ...prev.business, suite: e.target.value },
                      }))
                    }
                  />
                </Field>
                <Field label="City" htmlFor="b-city">
                  <input
                    id="b-city"
                    className={inputClass}
                    value={state.business.city}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        business: { ...prev.business, city: e.target.value },
                      }))
                    }
                  />
                </Field>
                <Field label="State" htmlFor="b-state">
                  <input
                    id="b-state"
                    className={inputClass}
                    value={state.business.state}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        business: { ...prev.business, state: e.target.value },
                      }))
                    }
                  />
                </Field>
                <Field label="ZIP" htmlFor="b-zip">
                  <input
                    id="b-zip"
                    className={inputClass}
                    value={state.business.zip}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        business: { ...prev.business, zip: e.target.value },
                      }))
                    }
                  />
                </Field>
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Google Business Profile URL" htmlFor="b-gbp">
                <input
                  id="b-gbp"
                  type="url"
                  className={inputClass}
                  value={state.business.googleBusinessUrl}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      business: {
                        ...prev.business,
                        googleBusinessUrl: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
              <Field label="Google Maps URL" htmlFor="b-maps">
                <input
                  id="b-maps"
                  type="url"
                  className={inputClass}
                  value={state.business.googleMapsUrl}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      business: {
                        ...prev.business,
                        googleMapsUrl: e.target.value,
                      },
                    }))
                  }
                />
              </Field>
            </div>
          </div>
        ) : null}

        {currentStepMeta.id === "category" ? (
          <div className="space-y-4">
            <StepHeading
              title="How should customers find you?"
              helper="Choose the category and specialties that best describe your business."
            />
            <Field label="Search categories" htmlFor="cat-search">
              <input
                id="cat-search"
                className={inputClass}
                value={categoryQuery}
                onChange={(e) => setCategoryQuery(e.target.value)}
                placeholder="Search…"
              />
            </Field>
            <Field label="Primary category" htmlFor="cat-primary" required>
              <select
                id="cat-primary"
                className={inputClass}
                value={state.primaryCategoryId}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    primaryCategoryId: e.target.value,
                    specialtyIds: [],
                  }))
                }
              >
                <option value="">Select…</option>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </Field>
            {selectedCategory?.specialties?.length ? (
              <div>
                <p className="text-sm font-medium text-navy">Specialties</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedCategory.specialties.map((spec) => {
                    const active = state.specialtyIds.includes(spec.id);
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            specialtyIds: active
                              ? prev.specialtyIds.filter((id) => id !== spec.id)
                              : [...prev.specialtyIds, spec.id],
                          }))
                        }
                        className={`rounded-sm border px-3 py-1.5 text-sm ${
                          active
                            ? "border-teal bg-teal/15 text-navy"
                            : "border-sand-dark bg-background text-navy/80"
                        }`}
                      >
                        {spec.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
            <Field
              label="Secondary category"
              htmlFor="cat-secondary"
              hint="Optional"
            >
              <select
                id="cat-secondary"
                className={inputClass}
                value={state.secondaryCategoryId}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    secondaryCategoryId: e.target.value,
                  }))
                }
              >
                <option value="">None</option>
                {directory.categories
                  .filter((c) => c.id !== state.primaryCategoryId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Other category / specialty" htmlFor="cat-other">
              <input
                id="cat-other"
                className={inputClass}
                value={state.otherText}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, otherText: e.target.value }))
                }
              />
            </Field>
          </div>
        ) : null}

        {currentStepMeta.id === "story" ? (
          <div className="space-y-4">
            <StepHeading
              title="What makes your business special?"
              helper="Tell us what you offer, who you serve, and why customers choose you."
            />
            <Field label="Preferred listing headline" htmlFor="headline">
              <input
                id="headline"
                className={inputClass}
                value={state.content.headline}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    content: { ...prev.content, headline: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Short description" htmlFor="short">
              <textarea
                id="short"
                rows={3}
                className={inputClass}
                value={state.content.shortDescription}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    content: {
                      ...prev.content,
                      shortDescription: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            <Field label="Full business description" htmlFor="full" required>
              <textarea
                id="full"
                rows={6}
                className={inputClass}
                value={state.content.fullDescription}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    content: {
                      ...prev.content,
                      fullDescription: e.target.value,
                    },
                  }))
                }
              />
            </Field>
            {(
              [
                ["primaryServicesText", "Primary services overview"],
                ["whyChooseUs", "Why customers should choose you"],
                ["serviceAreas", "Service areas / cities served"],
                ["certifications", "Notable certifications"],
                ["awards", "Awards or recognitions"],
                ["specialOffers", "Special offers"],
                ["anythingElse", "Anything else we should know"],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label} htmlFor={key}>
                <textarea
                  id={key}
                  rows={3}
                  className={inputClass}
                  value={state.content[key]}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      content: { ...prev.content, [key]: e.target.value },
                    }))
                  }
                />
              </Field>
            ))}

            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-navy">Services</p>
                <button
                  type="button"
                  className="text-sm text-teal"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      services: [
                        ...prev.services,
                        { name: "", description: "", url: "" },
                      ],
                    }))
                  }
                >
                  + Add service
                </button>
              </div>
              <div className="mt-3 space-y-3">
                {state.services.map((service, index) => (
                  <div
                    key={index}
                    className="space-y-2 rounded-sm border border-sand-dark/40 p-3"
                  >
                    <input
                      className={inputClass}
                      placeholder="Service name"
                      value={service.name}
                      onChange={(e) => {
                        const next = [...state.services];
                        next[index] = { ...service, name: e.target.value };
                        setState((prev) => ({ ...prev, services: next }));
                      }}
                    />
                    <textarea
                      className={inputClass}
                      rows={2}
                      placeholder="Short description"
                      value={service.description ?? ""}
                      onChange={(e) => {
                        const next = [...state.services];
                        next[index] = {
                          ...service,
                          description: e.target.value,
                        };
                        setState((prev) => ({ ...prev, services: next }));
                      }}
                    />
                    <input
                      className={inputClass}
                      placeholder="Optional URL"
                      value={service.url ?? ""}
                      onChange={(e) => {
                        const next = [...state.services];
                        next[index] = { ...service, url: e.target.value };
                        setState((prev) => ({ ...prev, services: next }));
                      }}
                    />
                    <button
                      type="button"
                      className="text-xs text-coral"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          services: prev.services.filter((_, i) => i !== index),
                        }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-navy">FAQs (optional)</p>
                <button
                  type="button"
                  className="text-sm text-teal"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      faqs: [...prev.faqs, { question: "", answer: "" }],
                    }))
                  }
                >
                  + Add FAQ
                </button>
              </div>
              <div className="mt-3 space-y-3">
                {state.faqs.map((faq, index) => (
                  <div
                    key={index}
                    className="space-y-2 rounded-sm border border-sand-dark/40 p-3"
                  >
                    <input
                      className={inputClass}
                      placeholder="Question"
                      value={faq.question}
                      onChange={(e) => {
                        const next = [...state.faqs];
                        next[index] = { ...faq, question: e.target.value };
                        setState((prev) => ({ ...prev, faqs: next }));
                      }}
                    />
                    <textarea
                      className={inputClass}
                      rows={2}
                      placeholder="Answer"
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...state.faqs];
                        next[index] = { ...faq, answer: e.target.value };
                        setState((prev) => ({ ...prev, faqs: next }));
                      }}
                    />
                    <button
                      type="button"
                      className="text-xs text-coral"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          faqs: prev.faqs.filter((_, i) => i !== index),
                        }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-2 text-sm text-navy/80">
              <input
                type="checkbox"
                className="mt-1"
                checked={state.seoAuthorization}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    seoAuthorization: e.target.checked,
                  }))
                }
              />
              <span>
                {fillDirectoryCopy(
                  directory.copy.seoAuthorizationLabelTemplate,
                  { brandName: directory.brandName },
                )}
              </span>
            </label>
          </div>
        ) : null}

        {currentStepMeta.id === "contact" ? (
          <div className="space-y-4">
            <StepHeading
              title="How can customers reach you?"
              helper="Add your preferred contact action, social profiles, and business hours."
            />
            <Field label="Preferred primary CTA" htmlFor="cta">
              <select
                id="cta"
                className={inputClass}
                value={state.cta.primaryCta}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    cta: { ...prev.cta, primaryCta: e.target.value },
                  }))
                }
              >
                <option value="">Select…</option>
                {PRIMARY_CTA_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              {(state.cta.primaryCta === "Book Appointment" ||
                state.cta.bookingUrl) && (
                <Field label="Booking URL" htmlFor="booking">
                  <input
                    id="booking"
                    type="url"
                    className={inputClass}
                    value={state.cta.bookingUrl}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        cta: { ...prev.cta, bookingUrl: e.target.value },
                      }))
                    }
                  />
                </Field>
              )}
              {(state.cta.primaryCta === "Request a Quote" ||
                state.cta.quoteUrl) && (
                <Field label="Quote URL" htmlFor="quote">
                  <input
                    id="quote"
                    type="url"
                    className={inputClass}
                    value={state.cta.quoteUrl}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        cta: { ...prev.cta, quoteUrl: e.target.value },
                      }))
                    }
                  />
                </Field>
              )}
              {(state.cta.primaryCta === "Order Online" ||
                state.cta.orderUrl) && (
                <Field label="Order URL" htmlFor="order">
                  <input
                    id="order"
                    type="url"
                    className={inputClass}
                    value={state.cta.orderUrl}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        cta: { ...prev.cta, orderUrl: e.target.value },
                      }))
                    }
                  />
                </Field>
              )}
              {(state.cta.primaryCta === "Schedule Consultation" ||
                state.cta.consultationUrl) && (
                <Field label="Consultation URL" htmlFor="consult">
                  <input
                    id="consult"
                    type="url"
                    className={inputClass}
                    value={state.cta.consultationUrl}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        cta: { ...prev.cta, consultationUrl: e.target.value },
                      }))
                    }
                  />
                </Field>
              )}
            </div>

            <div>
              <p className="text-sm font-medium text-navy">Social profiles</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SOCIAL_OPTIONS.map((opt) => {
                  const active = state.enabledSocials.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`rounded-sm border px-3 py-1.5 text-sm ${
                        active
                          ? "border-teal bg-teal/15"
                          : "border-sand-dark bg-background"
                      }`}
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          enabledSocials: active
                            ? prev.enabledSocials.filter((id) => id !== opt.id)
                            : [...prev.enabledSocials, opt.id],
                        }))
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {state.enabledSocials.map((id) => (
                  <Field key={id} label={id} htmlFor={`social-${id}`}>
                    <input
                      id={`social-${id}`}
                      type="url"
                      className={inputClass}
                      value={state.social[id as keyof typeof state.social]}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          social: { ...prev.social, [id]: e.target.value },
                        }))
                      }
                    />
                  </Field>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-navy">
              <input
                type="checkbox"
                checked={state.byAppointmentOnly}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    byAppointmentOnly: e.target.checked,
                  }))
                }
              />
              By appointment only
            </label>
            {!state.byAppointmentOnly ? (
              <>
                <button
                  type="button"
                  className="text-sm text-teal underline-offset-2 hover:underline"
                  onClick={() => {
                    const monday = state.schedule.find((d) => d.day === "Monday");
                    if (!monday) return;
                    setState((prev) => ({
                      ...prev,
                      schedule: prev.schedule.map((day) =>
                        ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].includes(
                          day.day,
                        )
                          ? {
                              ...day,
                              closed: monday.closed,
                              open24Hours: monday.open24Hours,
                              open: monday.open,
                              close: monday.close,
                            }
                          : day,
                      ),
                    }));
                  }}
                >
                  Same hours Monday–Friday
                </button>
                <div className="space-y-3">
                  {state.schedule.map((day, index) => (
                    <div
                      key={day.day}
                      className="grid gap-2 sm:grid-cols-[110px_1fr_1fr_1fr]"
                    >
                      <p className="text-sm font-medium text-navy">{day.day}</p>
                      <label className="flex items-center gap-2 text-xs text-navy/70">
                        <input
                          type="checkbox"
                          checked={day.closed}
                          onChange={(e) => {
                            const next = [...state.schedule];
                            next[index] = { ...day, closed: e.target.checked };
                            setState((prev) => ({ ...prev, schedule: next }));
                          }}
                        />
                        Closed
                      </label>
                      <label className="flex items-center gap-2 text-xs text-navy/70">
                        <input
                          type="checkbox"
                          checked={Boolean(day.open24Hours)}
                          disabled={day.closed}
                          onChange={(e) => {
                            const next = [...state.schedule];
                            next[index] = {
                              ...day,
                              open24Hours: e.target.checked,
                            };
                            setState((prev) => ({ ...prev, schedule: next }));
                          }}
                        />
                        24 hours
                      </label>
                      <div className="flex gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-2 sm:col-span-3">
                        <input
                          type="time"
                          className={inputClass}
                          disabled={day.closed || day.open24Hours}
                          value={day.open ?? ""}
                          onChange={(e) => {
                            const next = [...state.schedule];
                            next[index] = { ...day, open: e.target.value };
                            setState((prev) => ({ ...prev, schedule: next }));
                          }}
                        />
                        <input
                          type="time"
                          className={inputClass}
                          disabled={day.closed || day.open24Hours}
                          value={day.close ?? ""}
                          onChange={(e) => {
                            const next = [...state.schedule];
                            next[index] = { ...day, close: e.target.value };
                            setState((prev) => ({ ...prev, schedule: next }));
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}
            <Field label="Hours notes" htmlFor="hours-notes" hint="Holiday or seasonal hours">
              <textarea
                id="hours-notes"
                rows={2}
                className={inputClass}
                value={state.hoursNotes}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, hoursNotes: e.target.value }))
                }
              />
            </Field>
          </div>
        ) : null}

        {currentStepMeta.id === "media" ? (
          <div className="space-y-5">
            <StepHeading
              title="Show customers your business"
              helper="Upload clear, high-quality images that represent your brand and services."
            />
            <p className="text-sm text-navy/65">
              JPG, PNG, or WebP. Logo max 2MB (square preferred). Cover/gallery
              max 5MB (landscape preferred). Up to 12 gallery images.
            </p>
            <MediaUploadField
              label="Business logo"
              kind="logo"
              required
              value={state.logo}
              onChange={(logo) => setState((prev) => ({ ...prev, logo }))}
              hint="Square image preferred"
            />
            <MediaUploadField
              label="Cover / hero image"
              kind="cover"
              value={state.cover}
              onChange={(cover) => setState((prev) => ({ ...prev, cover }))}
              hint="Landscape preferred"
            />
            <MediaUploadField
              label="Owner or team photo"
              kind="owner"
              value={state.ownerPhoto}
              onChange={(ownerPhoto) =>
                setState((prev) => ({ ...prev, ownerPhoto }))
              }
            />
            <MediaUploadField
              label="Promotional image"
              kind="promo"
              value={state.promoImage}
              onChange={(promoImage) =>
                setState((prev) => ({ ...prev, promoImage }))
              }
            />
            <div>
              <p className="text-sm font-medium text-navy">Gallery</p>
              <MediaUploadField
                label="Add gallery image"
                kind="gallery"
                value={null}
                onChange={(asset) => {
                  if (!asset) return;
                  setState((prev) => ({
                    ...prev,
                    gallery: [...prev.gallery, asset].slice(0, 12),
                  }));
                }}
              />
              {state.gallery.length ? (
                <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {state.gallery.map((item, index) => (
                    <li key={`${item.url}-${index}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.url}
                        alt=""
                        className="h-24 w-full rounded-sm object-cover"
                      />
                      <button
                        type="button"
                        className="mt-1 text-xs text-coral"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            gallery: prev.gallery.filter((_, i) => i !== index),
                          }))
                        }
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <Field label="Video URL" htmlFor="video">
              <input
                id="video"
                type="url"
                className={inputClass}
                value={state.videoUrl}
                onChange={(e) =>
                  setState((prev) => ({ ...prev, videoUrl: e.target.value }))
                }
              />
            </Field>
            <Field label="YouTube or Vimeo URL" htmlFor="yt">
              <input
                id="yt"
                type="url"
                className={inputClass}
                value={state.youtubeOrVimeoUrl}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    youtubeOrVimeoUrl: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
        ) : null}

        {currentStepMeta.id === "package" ? (
          <div className="space-y-4">
            <StepHeading
              title="Your promotion details"
              helper="Complete the additional information included with your selected package."
            />
            {!showPackageStep ? (
              <p className="text-sm text-navy/70">
                Your selected package doesn’t need extra promotional fields.
                Continue to review your listing.
              </p>
            ) : null}
            {showFeatured ? (
              <>
                <Field label="Preferred featured headline" htmlFor="feat-h">
                  <input
                    id="feat-h"
                    className={inputClass}
                    value={String(state.packageDetails.featuredHeadline ?? "")}
                    onChange={(e) => setDetail("featuredHeadline", e.target.value)}
                  />
                </Field>
                <Field label="Key promotion message" htmlFor="feat-m">
                  <textarea
                    id="feat-m"
                    rows={3}
                    className={inputClass}
                    value={String(state.packageDetails.featuredPromoMessage ?? "")}
                    onChange={(e) =>
                      setDetail("featuredPromoMessage", e.target.value)
                    }
                  />
                </Field>
                <MediaUploadField
                  label="Preferred featured image"
                  kind="promo"
                  value={
                    (state.packageDetails.featuredImage as MediaAsset | null) ??
                    null
                  }
                  onChange={(asset) => setDetail("featuredImage", asset)}
                />
              </>
            ) : null}
            {showHomepage ? (
              <>
                <Field label="Homepage headline" htmlFor="hp-h">
                  <input
                    id="hp-h"
                    className={inputClass}
                    value={String(state.packageDetails.homepageHeadline ?? "")}
                    onChange={(e) => setDetail("homepageHeadline", e.target.value)}
                  />
                </Field>
                <Field label="Short promotional copy" htmlFor="hp-c">
                  <textarea
                    id="hp-c"
                    rows={3}
                    className={inputClass}
                    value={String(state.packageDetails.homepageCopy ?? "")}
                    onChange={(e) => setDetail("homepageCopy", e.target.value)}
                  />
                </Field>
                <Field label="Preferred promotion dates" htmlFor="hp-d">
                  <input
                    id="hp-d"
                    className={inputClass}
                    value={String(state.packageDetails.homepageDates ?? "")}
                    onChange={(e) => setDetail("homepageDates", e.target.value)}
                  />
                </Field>
                <Field label="CTA URL" htmlFor="hp-cta">
                  <input
                    id="hp-cta"
                    type="url"
                    className={inputClass}
                    value={String(state.packageDetails.homepageCtaUrl ?? "")}
                    onChange={(e) => setDetail("homepageCtaUrl", e.target.value)}
                  />
                </Field>
                <MediaUploadField
                  label="Promotional image"
                  kind="promo"
                  value={
                    (state.packageDetails.homepageImage as MediaAsset | null) ??
                    null
                  }
                  onChange={(asset) => setDetail("homepageImage", asset)}
                />
              </>
            ) : null}
            {showRealtor ? (
              <>
                {(
                  [
                    ["agentName", "Agent name"],
                    ["brokerage", "Brokerage"],
                    ["licenseNumber", "License number"],
                    ["marketsServed", "Markets served"],
                    ["propertySearchUrl", "Property search URL"],
                    ["homeValueUrl", "Home value URL"],
                    ["realtorBookingUrl", "Booking URL"],
                    ["featuredPropertyUrls", "Featured property URLs"],
                  ] as const
                ).map(([key, label]) => (
                  <Field key={key} label={label} htmlFor={key}>
                    <input
                      id={key}
                      className={inputClass}
                      value={String(state.packageDetails[key] ?? "")}
                      onChange={(e) => setDetail(key, e.target.value)}
                    />
                  </Field>
                ))}
                <Field label="Buyer services" htmlFor="buyer">
                  <textarea
                    id="buyer"
                    rows={3}
                    className={inputClass}
                    value={String(state.packageDetails.buyerServices ?? "")}
                    onChange={(e) => setDetail("buyerServices", e.target.value)}
                  />
                </Field>
                <Field label="Seller services" htmlFor="seller">
                  <textarea
                    id="seller"
                    rows={3}
                    className={inputClass}
                    value={String(state.packageDetails.sellerServices ?? "")}
                    onChange={(e) => setDetail("sellerServices", e.target.value)}
                  />
                </Field>
                <MediaUploadField
                  label="Realtor headshot"
                  kind="owner"
                  value={
                    (state.packageDetails.realtorHeadshot as MediaAsset | null) ??
                    null
                  }
                  onChange={(asset) => setDetail("realtorHeadshot", asset)}
                />
              </>
            ) : null}
            {showCategoryLeader ? (
              <>
                <Field label="Requested category" htmlFor="cl-cat">
                  <input
                    id="cl-cat"
                    className={inputClass}
                    value={String(
                      state.packageDetails.categoryLeaderCategory ?? "",
                    )}
                    onChange={(e) =>
                      setDetail("categoryLeaderCategory", e.target.value)
                    }
                  />
                </Field>
                <Field label="Leadership headline" htmlFor="cl-h">
                  <input
                    id="cl-h"
                    className={inputClass}
                    value={String(state.packageDetails.leadershipHeadline ?? "")}
                    onChange={(e) =>
                      setDetail("leadershipHeadline", e.target.value)
                    }
                  />
                </Field>
                <Field label="Category-specific value proposition" htmlFor="cl-v">
                  <textarea
                    id="cl-v"
                    rows={3}
                    className={inputClass}
                    value={String(state.packageDetails.categoryValueProp ?? "")}
                    onChange={(e) =>
                      setDetail("categoryValueProp", e.target.value)
                    }
                  />
                </Field>
                <label className="flex items-start gap-2 text-sm text-navy/80">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={Boolean(
                      state.packageDetails.categoryLeaderAcknowledged,
                    )}
                    onChange={(e) =>
                      setDetail("categoryLeaderAcknowledged", e.target.checked)
                    }
                  />
                  <span>{directory.copy.categoryLeaderAcknowledgmentText}</span>
                </label>
              </>
            ) : null}
            {showNewsletter ? (
              <>
                <Field label="Newsletter headline" htmlFor="nl-h">
                  <input
                    id="nl-h"
                    className={inputClass}
                    value={String(state.packageDetails.newsletterHeadline ?? "")}
                    onChange={(e) =>
                      setDetail("newsletterHeadline", e.target.value)
                    }
                  />
                </Field>
                <Field label="Promotional copy" htmlFor="nl-c">
                  <textarea
                    id="nl-c"
                    rows={3}
                    className={inputClass}
                    value={String(state.packageDetails.newsletterCopy ?? "")}
                    onChange={(e) => setDetail("newsletterCopy", e.target.value)}
                  />
                </Field>
                <Field label="Desired promotion date" htmlFor="nl-d">
                  <input
                    id="nl-d"
                    className={inputClass}
                    value={String(state.packageDetails.newsletterDate ?? "")}
                    onChange={(e) => setDetail("newsletterDate", e.target.value)}
                  />
                </Field>
                <Field label="CTA text" htmlFor="nl-ct">
                  <input
                    id="nl-ct"
                    className={inputClass}
                    value={String(state.packageDetails.newsletterCtaText ?? "")}
                    onChange={(e) =>
                      setDetail("newsletterCtaText", e.target.value)
                    }
                  />
                </Field>
                <Field label="CTA URL" htmlFor="nl-cu">
                  <input
                    id="nl-cu"
                    type="url"
                    className={inputClass}
                    value={String(state.packageDetails.newsletterCtaUrl ?? "")}
                    onChange={(e) =>
                      setDetail("newsletterCtaUrl", e.target.value)
                    }
                  />
                </Field>
                <MediaUploadField
                  label="Preferred image"
                  kind="promo"
                  value={
                    (state.packageDetails.newsletterImage as MediaAsset | null) ??
                    null
                  }
                  onChange={(asset) => setDetail("newsletterImage", asset)}
                />
              </>
            ) : null}
          </div>
        ) : null}

        {isReview || isSubmit ? (
          <div className="space-y-5">
            <StepHeading
              title={
                isReview
                  ? "Review your business page information"
                  : "You’re ready to submit"
              }
              helper={
                isReview
                  ? "Check everything carefully before submitting it to our team."
                  : "Confirm the details below and send them to our team for review."
              }
            />
            <p className="text-sm text-navy/65">
              {directory.copy.reviewDisclaimer}
            </p>
            <div className="overflow-hidden rounded-sm border border-sand-dark/50 bg-background">
              {state.cover?.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={state.cover.url}
                  alt=""
                  className="h-40 w-full object-cover"
                />
              ) : (
                <div className="flex h-28 items-center justify-center bg-sand/40 text-sm text-navy/40">
                  Cover preview
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start gap-4">
                  {state.logo?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={state.logo.url}
                      alt=""
                      className="h-16 w-16 rounded-sm border border-sand-dark/40 object-cover"
                    />
                  ) : null}
                  <div>
                    <p className="font-display text-2xl text-navy">
                      {state.business.name || "Business name"}
                    </p>
                    <p className="mt-1 text-sm text-teal">
                      {state.content.headline || packageLabel}
                    </p>
                    <p className="mt-1 text-xs text-navy/55">
                      {selectedCategory?.title}
                      {state.specialtyIds.length
                        ? ` · ${selectedCategory?.specialties
                            ?.filter((s) => state.specialtyIds.includes(s.id))
                            .map((s) => s.title)
                            .join(", ")}`
                        : ""}
                    </p>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-navy/75">
                  {state.content.shortDescription ||
                    state.content.fullDescription.slice(0, 280) ||
                    "Your description will appear here."}
                </p>
                {state.services.length ? (
                  <ul className="mt-4 space-y-1 text-sm text-navy/70">
                    {state.services.map((s, i) => (
                      <li key={i}>• {s.name}</li>
                    ))}
                  </ul>
                ) : null}
                {state.cta.primaryCta ? (
                  <span className="mt-5 inline-block rounded-sm bg-coral px-4 py-2 text-sm font-semibold text-cream">
                    {state.cta.primaryCta}
                  </span>
                ) : null}
                <div className="mt-4 grid gap-1 text-xs text-navy/60 sm:grid-cols-2">
                  <p>{state.contact.email}</p>
                  <p>{state.contact.phone}</p>
                  <p>{state.business.website}</p>
                  <p>{packageLabel}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {ONBOARDING_STEPS.filter((s) => s.id !== "submit").map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  className="rounded-sm border border-sand-dark px-3 py-1.5 text-xs text-navy/70 hover:border-teal"
                  onClick={() => setStep(i)}
                >
                  Edit {s.name}
                </button>
              ))}
            </div>

            <label className="flex items-start gap-2 text-sm text-navy/80">
              <input
                type="checkbox"
                className="mt-1"
                checked={state.publishingAuthorization}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    publishingAuthorization: e.target.checked,
                  }))
                }
              />
              <span>
                {fillDirectoryCopy(
                  directory.copy.publishingAuthorizationLabelTemplate,
                  { brandName: directory.brandName },
                )}
                <span className="text-coral"> *</span>
              </span>
            </label>
          </div>
        ) : null}
      </div>

      {!isSubmit || !success ? (
        <div className="sticky bottom-0 z-20 -mx-4 border-t border-sand-dark/40 bg-background/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={goBack}
              disabled={step === 0 || submitting}
              className="rounded-sm border border-sand-dark px-5 py-3 text-sm font-medium text-navy disabled:opacity-40"
            >
              Back
            </button>
            <div className="flex items-center gap-3">
              {savingDraft ? (
                <span className="text-xs text-navy/50">Saving draft…</span>
              ) : null}
              {isReview || isSubmit ? (
                <button
                  type="button"
                  onClick={() => void submitFinal()}
                  disabled={submitting}
                  className="rounded-sm bg-coral px-6 py-3 text-sm font-semibold text-cream disabled:opacity-60"
                >
                  {submitting ? "Submitting…" : "Submit for review"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void goNext()}
                  disabled={savingDraft}
                  className="rounded-sm bg-navy px-6 py-3 text-sm font-semibold text-cream disabled:opacity-60"
                >
                  Continue
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
