"use client";

import { businessCategories } from "@/lib/directory/categories";
import { HoneypotField } from "@/lib/inquiries/client";
import {
  INTAKE_ERROR_MESSAGE,
  PRIMARY_CTA_OPTIONS,
  WEEKDAYS,
  type DayHours,
  type MediaAsset,
} from "@/lib/intake/types";
import { FormEvent, type ReactNode, useMemo, useState } from "react";

const inputClass =
  "mt-1.5 w-full rounded-sm border border-sand-dark bg-cream px-4 py-3 text-sm text-navy focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal";
const labelClass = "block text-sm font-medium text-navy";
const sectionClass =
  "scroll-mt-28 rounded-sm border border-sand-dark/60 bg-cream p-5 sm:p-6";

type UploadKind = "logo" | "cover" | "owner" | "gallery" | "promo";

function defaultSchedule(): DayHours[] {
  return WEEKDAYS.map((day) => ({
    day,
    closed: day === "Sunday",
    open: day === "Sunday" ? "" : "09:00",
    close: day === "Sunday" ? "" : "17:00",
  }));
}

async function uploadFile(
  file: File,
  kind: UploadKind,
): Promise<MediaAsset> {
  const body = new FormData();
  body.append("file", file);
  body.append("kind", kind);
  const response = await fetch("/api/business-intake/upload", {
    method: "POST",
    body,
  });
  const data = (await response.json().catch(() => null)) as {
    ok?: boolean;
    error?: string;
    asset?: MediaAsset;
  } | null;
  if (!response.ok || !data?.ok || !data.asset) {
    throw new Error(data?.error || "Upload failed");
  }
  return data.asset;
}

function Field({
  label,
  htmlFor,
  required,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
        {required ? <span className="text-coral"> *</span> : null}
      </label>
      {children}
      {hint ? <p className="mt-1 text-xs text-navy/55">{hint}</p> : null}
    </div>
  );
}

function MediaUpload({
  label,
  kind,
  required,
  value,
  onChange,
  hint,
}: {
  label: string;
  kind: UploadKind;
  required?: boolean;
  value: MediaAsset | null;
  onChange: (asset: MediaAsset | null) => void;
  hint?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const asset = await uploadFile(file, kind);
      onChange(asset);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className={labelClass}>
        {label}
        {required ? <span className="text-coral"> *</span> : null}
      </p>
      {hint ? <p className="mt-1 text-xs text-navy/55">{hint}</p> : null}
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center rounded-sm border border-sand-dark bg-background px-3 py-2 text-sm text-navy hover:border-teal">
          {busy ? "Uploading…" : value ? "Replace file" : "Choose file"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </label>
        {value ? (
          <button
            type="button"
            className="text-sm text-coral underline-offset-2 hover:underline"
            onClick={() => onChange(null)}
            disabled={busy}
          >
            Remove
          </button>
        ) : null}
      </div>
      {value?.url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value.url}
          alt=""
          className="mt-3 h-24 w-auto max-w-full rounded-sm border border-sand-dark/50 object-cover"
        />
      ) : null}
      {error ? <p className="mt-2 text-sm text-coral">{error}</p> : null}
    </div>
  );
}

export default function BusinessIntakeForm({
  packageId,
  packageLabel,
}: {
  packageId: string;
  packageLabel: string;
}) {
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");

  const [stripePaymentEmail, setStripePaymentEmail] = useState("");
  const [stripePaymentReference, setStripePaymentReference] = useState("");

  const [contact, setContact] = useState({
    name: "",
    jobTitle: "",
    email: "",
    phone: "",
  });
  const [business, setBusiness] = useState({
    name: "",
    website: "",
    phone: "",
    email: "",
    street: "",
    city: "Pompano Beach",
    state: "FL",
    zip: "",
    googleBusinessUrl: "",
    googleMapsUrl: "",
    yearsInBusiness: "",
  });
  const [primaryCategoryId, setPrimaryCategoryId] = useState("");
  const [specialtyIds, setSpecialtyIds] = useState<string[]>([]);
  const [specialtyOther, setSpecialtyOther] = useState("");
  const [content, setContent] = useState({
    headline: "",
    shortDescription: "",
    fullDescription: "",
    mainServices: "",
    whyChooseUs: "",
    areasServed: "",
    languages: "",
    specialOffers: "",
    anythingElse: "",
  });
  const [cta, setCta] = useState({
    primaryCta: "",
    bookingUrl: "",
    quoteUrl: "",
    orderUrl: "",
  });
  const [social, setSocial] = useState({
    facebook: "",
    instagram: "",
    linkedin: "",
    tiktok: "",
    youtube: "",
    x: "",
  });
  const [byAppointmentOnly, setByAppointmentOnly] = useState(false);
  const [schedule, setSchedule] = useState<DayHours[]>(defaultSchedule);
  const [logo, setLogo] = useState<MediaAsset | null>(null);
  const [cover, setCover] = useState<MediaAsset | null>(null);
  const [ownerPhoto, setOwnerPhoto] = useState<MediaAsset | null>(null);
  const [gallery, setGallery] = useState<MediaAsset[]>([]);
  const [promoImage, setPromoImage] = useState<MediaAsset | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [youtubeOrVimeoUrl, setYoutubeOrVimeoUrl] = useState("");
  const [realtor, setRealtor] = useState({
    agentName: "",
    brokerage: "",
    licenseNumber: "",
    marketsServed: "",
    buyerServices: "",
    sellerServices: "",
    propertySearchUrl: "",
    homeValueUrl: "",
    calendlyUrl: "",
    featuredListings: "",
  });
  const [packageExtras, setPackageExtras] = useState({
    homepageHeadline: "",
    homepageCampaignDates: "",
    categoryLeaderNote: "",
    newsletterHeadline: "",
    newsletterCopy: "",
    newsletterDate: "",
    newsletterCtaUrl: "",
  });
  const [homepagePromoImage, setHomepagePromoImage] =
    useState<MediaAsset | null>(null);
  const [newsletterImage, setNewsletterImage] = useState<MediaAsset | null>(
    null,
  );
  const [seoAuthorization, setSeoAuthorization] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  const [galleryError, setGalleryError] = useState("");
  const [galleryBusy, setGalleryBusy] = useState(false);

  const selectedCategory = useMemo(
    () => businessCategories.find((c) => c.id === primaryCategoryId),
    [primaryCategoryId],
  );
  const showRealtor =
    packageId === "featured-realtor" || primaryCategoryId === "real-estate";
  const showHomepage = packageId === "homepage-spotlight";
  const showCategoryLeader = packageId === "category-leader";
  const showNewsletter = packageId === "newsletter-spotlight";

  function toggleSpecialty(id: string) {
    setSpecialtyIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function addGalleryFiles(files: FileList | null) {
    if (!files?.length) return;
    setGalleryBusy(true);
    setGalleryError("");
    try {
      const remaining = 12 - gallery.length;
      const batch = Array.from(files).slice(0, remaining);
      const uploaded: MediaAsset[] = [];
      for (const file of batch) {
        uploaded.push(await uploadFile(file, "gallery"));
      }
      setGallery((prev) => [...prev, ...uploaded].slice(0, 12));
    } catch (err) {
      setGalleryError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setGalleryBusy(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    if (!logo) {
      setStatus("error");
      setFeedback("Logo is required.");
      return;
    }
    if (!confirmation) {
      setStatus("error");
      setFeedback("Please confirm the information is accurate.");
      return;
    }

    setStatus("submitting");
    setFeedback("");

    const payload = {
      website: honeypot,
      package: packageId,
      stripePaymentEmail,
      stripePaymentReference,
      contact,
      business,
      category: {
        primaryCategoryId,
        specialtyIds,
        specialtyOther,
      },
      content,
      cta,
      social,
      hours: { byAppointmentOnly, schedule },
      media: {
        logo,
        cover,
        ownerPhoto,
        gallery,
        promoImage,
        videoUrl,
        youtubeOrVimeoUrl,
      },
      realtor,
      packageExtras: {
        ...packageExtras,
        homepagePromoImage,
        newsletterImage,
      },
      seoAuthorization,
      confirmation,
    };

    try {
      const response = await fetch("/api/business-intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setStatus("error");
        setFeedback(data?.error || INTAKE_ERROR_MESSAGE);
        return;
      }

      setStatus("success");
      setFeedback(
        data.message ||
          "Thank you! We received your business information.",
      );
    } catch {
      setStatus("error");
      setFeedback(INTAKE_ERROR_MESSAGE);
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="rounded-sm border border-teal/30 bg-teal/10 px-5 py-6"
      >
        <h2 className="font-display text-2xl text-navy">Submission received</h2>
        <p className="mt-3 text-sm leading-relaxed text-navy/80">{feedback}</p>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form onSubmit={handleSubmit} className="relative space-y-6">
      <div className="sticky top-16 z-20 -mx-1 border border-sand-dark/50 bg-navy px-4 py-3 text-cream shadow-sm sm:mx-0 sm:rounded-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal">
          Selected package
        </p>
        <p className="mt-1 font-display text-lg text-cream">{packageLabel}</p>
      </div>

      {status === "error" && feedback ? (
        <div
          role="alert"
          className="rounded-sm border border-coral/30 bg-coral/10 px-5 py-4"
        >
          <p className="text-sm leading-relaxed text-navy/80">{feedback}</p>
        </div>
      ) : null}

      <HoneypotField
        id="intake-website"
        value={honeypot}
        onChange={setHoneypot}
      />

      <section className={sectionClass} id="section-payment">
        <h2 className="font-display text-xl text-navy">A. Payment reference</h2>
        <p className="mt-1 text-sm text-navy/65">
          Optional — helps us match your purchase to this intake.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Stripe / payment email" htmlFor="stripe-email">
            <input
              id="stripe-email"
              type="email"
              className={inputClass}
              value={stripePaymentEmail}
              onChange={(e) => setStripePaymentEmail(e.target.value)}
            />
          </Field>
          <Field label="Payment reference / receipt #" htmlFor="stripe-ref">
            <input
              id="stripe-ref"
              type="text"
              className={inputClass}
              value={stripePaymentReference}
              onChange={(e) => setStripePaymentReference(e.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className={sectionClass} id="section-contact">
        <h2 className="font-display text-xl text-navy">B. Contact person</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="contact-name" required>
            <input
              id="contact-name"
              required
              className={inputClass}
              value={contact.name}
              onChange={(e) =>
                setContact((prev) => ({ ...prev, name: e.target.value }))
              }
            />
          </Field>
          <Field label="Job title" htmlFor="contact-title">
            <input
              id="contact-title"
              className={inputClass}
              value={contact.jobTitle}
              onChange={(e) =>
                setContact((prev) => ({ ...prev, jobTitle: e.target.value }))
              }
            />
          </Field>
          <Field label="Email" htmlFor="contact-email" required>
            <input
              id="contact-email"
              type="email"
              required
              className={inputClass}
              value={contact.email}
              onChange={(e) =>
                setContact((prev) => ({ ...prev, email: e.target.value }))
              }
            />
          </Field>
          <Field label="Phone" htmlFor="contact-phone" required>
            <input
              id="contact-phone"
              type="tel"
              required
              className={inputClass}
              value={contact.phone}
              onChange={(e) =>
                setContact((prev) => ({ ...prev, phone: e.target.value }))
              }
            />
          </Field>
        </div>
      </section>

      <section className={sectionClass} id="section-business">
        <h2 className="font-display text-xl text-navy">C. Business details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Business name" htmlFor="biz-name" required>
              <input
                id="biz-name"
                required
                className={inputClass}
                value={business.name}
                onChange={(e) =>
                  setBusiness((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </Field>
          </div>
          <Field label="Website" htmlFor="biz-website">
            <input
              id="biz-website"
              type="url"
              className={inputClass}
              placeholder="https://"
              value={business.website}
              onChange={(e) =>
                setBusiness((prev) => ({ ...prev, website: e.target.value }))
              }
            />
          </Field>
          <Field label="Business phone" htmlFor="biz-phone">
            <input
              id="biz-phone"
              type="tel"
              className={inputClass}
              value={business.phone}
              onChange={(e) =>
                setBusiness((prev) => ({ ...prev, phone: e.target.value }))
              }
            />
          </Field>
          <Field label="Business email" htmlFor="biz-email">
            <input
              id="biz-email"
              type="email"
              className={inputClass}
              value={business.email}
              onChange={(e) =>
                setBusiness((prev) => ({ ...prev, email: e.target.value }))
              }
            />
          </Field>
          <Field label="Years in business" htmlFor="biz-years">
            <input
              id="biz-years"
              className={inputClass}
              value={business.yearsInBusiness}
              onChange={(e) =>
                setBusiness((prev) => ({
                  ...prev,
                  yearsInBusiness: e.target.value,
                }))
              }
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Street address" htmlFor="biz-street">
              <input
                id="biz-street"
                className={inputClass}
                value={business.street}
                onChange={(e) =>
                  setBusiness((prev) => ({ ...prev, street: e.target.value }))
                }
              />
            </Field>
          </div>
          <Field label="City" htmlFor="biz-city">
            <input
              id="biz-city"
              className={inputClass}
              value={business.city}
              onChange={(e) =>
                setBusiness((prev) => ({ ...prev, city: e.target.value }))
              }
            />
          </Field>
          <Field label="State" htmlFor="biz-state">
            <input
              id="biz-state"
              className={inputClass}
              value={business.state}
              onChange={(e) =>
                setBusiness((prev) => ({ ...prev, state: e.target.value }))
              }
            />
          </Field>
          <Field label="ZIP" htmlFor="biz-zip">
            <input
              id="biz-zip"
              className={inputClass}
              value={business.zip}
              onChange={(e) =>
                setBusiness((prev) => ({ ...prev, zip: e.target.value }))
              }
            />
          </Field>
          <Field label="Google Business Profile URL" htmlFor="biz-gbp">
            <input
              id="biz-gbp"
              type="url"
              className={inputClass}
              value={business.googleBusinessUrl}
              onChange={(e) =>
                setBusiness((prev) => ({
                  ...prev,
                  googleBusinessUrl: e.target.value,
                }))
              }
            />
          </Field>
          <Field label="Google Maps URL" htmlFor="biz-maps">
            <input
              id="biz-maps"
              type="url"
              className={inputClass}
              value={business.googleMapsUrl}
              onChange={(e) =>
                setBusiness((prev) => ({
                  ...prev,
                  googleMapsUrl: e.target.value,
                }))
              }
            />
          </Field>
        </div>
      </section>

      <section className={sectionClass} id="section-category">
        <h2 className="font-display text-xl text-navy">D. Category</h2>
        <div className="mt-4 space-y-4">
          <Field label="Primary category" htmlFor="category" required>
            <select
              id="category"
              required
              className={inputClass}
              value={primaryCategoryId}
              onChange={(e) => {
                setPrimaryCategoryId(e.target.value);
                setSpecialtyIds([]);
              }}
            >
              <option value="">Select a category</option>
              {businessCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </select>
          </Field>
          {selectedCategory?.specialties?.length ? (
            <div>
              <p className={labelClass}>Specialties</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedCategory.specialties.map((spec) => {
                  const active = specialtyIds.includes(spec.id);
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => toggleSpecialty(spec.id)}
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
          <Field label="Other specialty (optional)" htmlFor="specialty-other">
            <input
              id="specialty-other"
              className={inputClass}
              value={specialtyOther}
              onChange={(e) => setSpecialtyOther(e.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className={sectionClass} id="section-content">
        <h2 className="font-display text-xl text-navy">E. Listing content</h2>
        <div className="mt-4 space-y-4">
          <Field label="Headline" htmlFor="headline">
            <input
              id="headline"
              className={inputClass}
              value={content.headline}
              onChange={(e) =>
                setContent((prev) => ({ ...prev, headline: e.target.value }))
              }
            />
          </Field>
          <Field
            label="Short description"
            htmlFor="short-desc"
            hint="1–2 sentences for cards and previews."
          >
            <textarea
              id="short-desc"
              rows={3}
              className={inputClass}
              value={content.shortDescription}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  shortDescription: e.target.value,
                }))
              }
            />
          </Field>
          <Field
            label="Full description"
            htmlFor="full-desc"
            required
            hint="Tell visitors what you do and who you serve."
          >
            <textarea
              id="full-desc"
              rows={6}
              required
              className={inputClass}
              value={content.fullDescription}
              onChange={(e) =>
                setContent((prev) => ({
                  ...prev,
                  fullDescription: e.target.value,
                }))
              }
            />
          </Field>
          {(
            [
              ["mainServices", "Main services / menu highlights"],
              ["whyChooseUs", "Why choose us"],
              ["areasServed", "Areas served"],
              ["languages", "Languages spoken"],
              ["specialOffers", "Special offers"],
              ["anythingElse", "Anything else we should know"],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} label={label} htmlFor={key}>
              <textarea
                id={key}
                rows={3}
                className={inputClass}
                value={content[key]}
                onChange={(e) =>
                  setContent((prev) => ({ ...prev, [key]: e.target.value }))
                }
              />
            </Field>
          ))}
        </div>
      </section>

      <section className={sectionClass} id="section-cta">
        <h2 className="font-display text-xl text-navy">F. Calls to action</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Primary CTA" htmlFor="primary-cta">
            <select
              id="primary-cta"
              className={inputClass}
              value={cta.primaryCta}
              onChange={(e) =>
                setCta((prev) => ({ ...prev, primaryCta: e.target.value }))
              }
            >
              <option value="">Select</option>
              {PRIMARY_CTA_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Booking URL" htmlFor="booking-url">
            <input
              id="booking-url"
              type="url"
              className={inputClass}
              value={cta.bookingUrl}
              onChange={(e) =>
                setCta((prev) => ({ ...prev, bookingUrl: e.target.value }))
              }
            />
          </Field>
          <Field label="Quote / contact form URL" htmlFor="quote-url">
            <input
              id="quote-url"
              type="url"
              className={inputClass}
              value={cta.quoteUrl}
              onChange={(e) =>
                setCta((prev) => ({ ...prev, quoteUrl: e.target.value }))
              }
            />
          </Field>
          <Field label="Order online URL" htmlFor="order-url">
            <input
              id="order-url"
              type="url"
              className={inputClass}
              value={cta.orderUrl}
              onChange={(e) =>
                setCta((prev) => ({ ...prev, orderUrl: e.target.value }))
              }
            />
          </Field>
        </div>
      </section>

      <section className={sectionClass} id="section-social">
        <h2 className="font-display text-xl text-navy">G. Social links</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {(
            [
              ["facebook", "Facebook"],
              ["instagram", "Instagram"],
              ["linkedin", "LinkedIn"],
              ["tiktok", "TikTok"],
              ["youtube", "YouTube"],
              ["x", "X (Twitter)"],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} label={label} htmlFor={`social-${key}`}>
              <input
                id={`social-${key}`}
                type="url"
                className={inputClass}
                value={social[key]}
                onChange={(e) =>
                  setSocial((prev) => ({ ...prev, [key]: e.target.value }))
                }
              />
            </Field>
          ))}
        </div>
      </section>

      <section className={sectionClass} id="section-hours">
        <h2 className="font-display text-xl text-navy">H. Hours</h2>
        <label className="mt-4 flex items-center gap-2 text-sm text-navy">
          <input
            type="checkbox"
            checked={byAppointmentOnly}
            onChange={(e) => setByAppointmentOnly(e.target.checked)}
          />
          By appointment only
        </label>
        {!byAppointmentOnly ? (
          <div className="mt-4 space-y-3">
            {schedule.map((day, index) => (
              <div
                key={day.day}
                className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:items-center"
              >
                <p className="text-sm font-medium text-navy">{day.day}</p>
                <label className="flex items-center gap-2 text-sm text-navy/80">
                  <input
                    type="checkbox"
                    checked={day.closed}
                    onChange={(e) => {
                      const next = [...schedule];
                      next[index] = { ...day, closed: e.target.checked };
                      setSchedule(next);
                    }}
                  />
                  Closed
                </label>
                <input
                  type="time"
                  className={inputClass}
                  disabled={day.closed}
                  value={day.open ?? ""}
                  onChange={(e) => {
                    const next = [...schedule];
                    next[index] = { ...day, open: e.target.value };
                    setSchedule(next);
                  }}
                />
                <input
                  type="time"
                  className={inputClass}
                  disabled={day.closed}
                  value={day.close ?? ""}
                  onChange={(e) => {
                    const next = [...schedule];
                    next[index] = { ...day, close: e.target.value };
                    setSchedule(next);
                  }}
                />
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <section className={sectionClass} id="section-media">
        <h2 className="font-display text-xl text-navy">I. Photos & media</h2>
        <p className="mt-1 text-sm text-navy/65">
          JPG, PNG, or WebP. Logo max 2MB; other images max 5MB.
        </p>
        <div className="mt-4 space-y-5">
          <MediaUpload
            label="Logo"
            kind="logo"
            required
            value={logo}
            onChange={setLogo}
          />
          <MediaUpload
            label="Cover / hero image"
            kind="cover"
            value={cover}
            onChange={setCover}
          />
          <MediaUpload
            label="Owner / team photo"
            kind="owner"
            value={ownerPhoto}
            onChange={setOwnerPhoto}
          />
          <MediaUpload
            label="Promo image"
            kind="promo"
            value={promoImage}
            onChange={setPromoImage}
          />
          <div>
            <p className={labelClass}>Gallery (up to 12)</p>
            <label className="mt-2 inline-flex cursor-pointer items-center rounded-sm border border-sand-dark bg-background px-3 py-2 text-sm text-navy hover:border-teal">
              {galleryBusy ? "Uploading…" : "Add gallery images"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                disabled={galleryBusy || gallery.length >= 12}
                onChange={(e) => {
                  void addGalleryFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
            {gallery.length ? (
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {gallery.map((item, index) => (
                  <li key={`${item.publicId ?? item.url}-${index}`}>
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
                        setGallery((prev) =>
                          prev.filter((_, i) => i !== index),
                        )
                      }
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {galleryError ? (
              <p className="mt-2 text-sm text-coral">{galleryError}</p>
            ) : null}
          </div>
          <Field label="Video URL (optional)" htmlFor="video-url">
            <input
              id="video-url"
              type="url"
              className={inputClass}
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
            />
          </Field>
          <Field
            label="YouTube or Vimeo URL (optional)"
            htmlFor="youtube-url"
          >
            <input
              id="youtube-url"
              type="url"
              className={inputClass}
              value={youtubeOrVimeoUrl}
              onChange={(e) => setYoutubeOrVimeoUrl(e.target.value)}
            />
          </Field>
        </div>
      </section>

      {showRealtor ? (
        <section className={sectionClass} id="section-realtor">
          <h2 className="font-display text-xl text-navy">
            J. Realtor / real estate details
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {(
              [
                ["agentName", "Agent name"],
                ["brokerage", "Brokerage"],
                ["licenseNumber", "License number"],
                ["marketsServed", "Markets served"],
                ["propertySearchUrl", "Property search URL"],
                ["homeValueUrl", "Home value URL"],
                ["calendlyUrl", "Calendly / booking URL"],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label} htmlFor={key}>
                <input
                  id={key}
                  className={inputClass}
                  value={realtor[key]}
                  onChange={(e) =>
                    setRealtor((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                />
              </Field>
            ))}
            <div className="sm:col-span-2">
              <Field label="Buyer services" htmlFor="buyerServices">
                <textarea
                  id="buyerServices"
                  rows={3}
                  className={inputClass}
                  value={realtor.buyerServices}
                  onChange={(e) =>
                    setRealtor((prev) => ({
                      ...prev,
                      buyerServices: e.target.value,
                    }))
                  }
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Seller services" htmlFor="sellerServices">
                <textarea
                  id="sellerServices"
                  rows={3}
                  className={inputClass}
                  value={realtor.sellerServices}
                  onChange={(e) =>
                    setRealtor((prev) => ({
                      ...prev,
                      sellerServices: e.target.value,
                    }))
                  }
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field
                label="Featured listings notes"
                htmlFor="featuredListings"
              >
                <textarea
                  id="featuredListings"
                  rows={3}
                  className={inputClass}
                  value={realtor.featuredListings}
                  onChange={(e) =>
                    setRealtor((prev) => ({
                      ...prev,
                      featuredListings: e.target.value,
                    }))
                  }
                />
              </Field>
            </div>
          </div>
        </section>
      ) : null}

      {showHomepage || showCategoryLeader || showNewsletter ? (
        <section className={sectionClass} id="section-package-extras">
          <h2 className="font-display text-xl text-navy">
            K. Package-specific details
          </h2>
          <div className="mt-4 space-y-4">
            {showHomepage ? (
              <>
                <Field label="Homepage headline" htmlFor="hp-headline">
                  <input
                    id="hp-headline"
                    className={inputClass}
                    value={packageExtras.homepageHeadline}
                    onChange={(e) =>
                      setPackageExtras((prev) => ({
                        ...prev,
                        homepageHeadline: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field
                  label="Campaign dates"
                  htmlFor="hp-dates"
                  hint="Preferred start / end dates"
                >
                  <input
                    id="hp-dates"
                    className={inputClass}
                    value={packageExtras.homepageCampaignDates}
                    onChange={(e) =>
                      setPackageExtras((prev) => ({
                        ...prev,
                        homepageCampaignDates: e.target.value,
                      }))
                    }
                  />
                </Field>
                <MediaUpload
                  label="Homepage promo image"
                  kind="promo"
                  value={homepagePromoImage}
                  onChange={setHomepagePromoImage}
                />
              </>
            ) : null}
            {showCategoryLeader ? (
              <Field
                label="Category leader notes"
                htmlFor="cl-note"
                hint="What should stand out in your category placement?"
              >
                <textarea
                  id="cl-note"
                  rows={4}
                  className={inputClass}
                  value={packageExtras.categoryLeaderNote}
                  onChange={(e) =>
                    setPackageExtras((prev) => ({
                      ...prev,
                      categoryLeaderNote: e.target.value,
                    }))
                  }
                />
              </Field>
            ) : null}
            {showNewsletter ? (
              <>
                <Field label="Newsletter headline" htmlFor="nl-headline">
                  <input
                    id="nl-headline"
                    className={inputClass}
                    value={packageExtras.newsletterHeadline}
                    onChange={(e) =>
                      setPackageExtras((prev) => ({
                        ...prev,
                        newsletterHeadline: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Newsletter copy" htmlFor="nl-copy">
                  <textarea
                    id="nl-copy"
                    rows={4}
                    className={inputClass}
                    value={packageExtras.newsletterCopy}
                    onChange={(e) =>
                      setPackageExtras((prev) => ({
                        ...prev,
                        newsletterCopy: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Preferred send date" htmlFor="nl-date">
                  <input
                    id="nl-date"
                    className={inputClass}
                    value={packageExtras.newsletterDate}
                    onChange={(e) =>
                      setPackageExtras((prev) => ({
                        ...prev,
                        newsletterDate: e.target.value,
                      }))
                    }
                  />
                </Field>
                <Field label="Newsletter CTA URL" htmlFor="nl-cta">
                  <input
                    id="nl-cta"
                    type="url"
                    className={inputClass}
                    value={packageExtras.newsletterCtaUrl}
                    onChange={(e) =>
                      setPackageExtras((prev) => ({
                        ...prev,
                        newsletterCtaUrl: e.target.value,
                      }))
                    }
                  />
                </Field>
                <MediaUpload
                  label="Newsletter image"
                  kind="promo"
                  value={newsletterImage}
                  onChange={setNewsletterImage}
                />
              </>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className={sectionClass} id="section-confirm">
        <h2 className="font-display text-xl text-navy">L. Authorization</h2>
        <div className="mt-4 space-y-3 text-sm text-navy/80">
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-1"
              checked={seoAuthorization}
              onChange={(e) => setSeoAuthorization(e.target.checked)}
            />
            <span>
              I authorize Affordable Pompano to edit spelling, formatting, and
              light SEO wording for clarity while preserving my meaning.
            </span>
          </label>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-1"
              required
              checked={confirmation}
              onChange={(e) => setConfirmation(e.target.checked)}
            />
            <span>
              I confirm this information is accurate and I have permission to
              use the uploaded photos and brand assets.
              <span className="text-coral"> *</span>
            </span>
          </label>
        </div>
      </section>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-sm bg-coral px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-coral/90 disabled:opacity-60 sm:w-auto"
      >
        {submitting ? "Submitting…" : "Submit business information"}
      </button>
    </form>
  );
}
