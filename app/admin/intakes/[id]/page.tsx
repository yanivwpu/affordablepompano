import AdminIntakeStatusForm from "@/components/AdminIntakeStatusForm";
import AdminLogoutButton from "@/components/AdminLogoutButton";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getBusinessIntakeById } from "@/lib/intake/repository";
import type { BusinessIntakeRecord, MediaAsset } from "@/lib/intake/types";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";

export const metadata = {
  title: "Intake Detail | Admin",
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminIntakeDetailPage({ params }: PageProps) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const { id } = await params;
  let intake: BusinessIntakeRecord | null = null;
  try {
    intake = await getBusinessIntakeById(id);
  } catch {
    intake = null;
  }
  if (!intake) notFound();

  return (
    <section className="bg-background py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/intakes"
            className="text-sm text-teal underline-offset-2 hover:underline"
          >
            ← All intakes
          </Link>
          <AdminLogoutButton />
        </div>

        <h1 className="font-display mt-4 text-3xl text-navy">
          {intake.business.name}
        </h1>
        <p className="mt-1 text-sm text-navy/65">
          {intake.packageLabel} · Submitted{" "}
          {new Date(intake.submittedAt).toLocaleString()}
        </p>

        <div className="mt-6 rounded-sm border border-sand-dark/50 bg-cream p-4">
          <AdminIntakeStatusForm id={intake.id} currentStatus={intake.status} />
        </div>

        <div className="mt-8 space-y-6">
          <Block title="Contact">
            <CopyRow label="Name" value={intake.contact.name} />
            <CopyRow label="Email" value={intake.contact.email} />
            <CopyRow label="Phone" value={intake.contact.phone} />
            <CopyRow label="Title" value={intake.contact.jobTitle} />
          </Block>

          <Block title="Business">
            <CopyRow label="Name" value={intake.business.name} />
            <CopyRow label="Website" value={intake.business.website} />
            <CopyRow label="Phone" value={intake.business.phone} />
            <CopyRow label="Email" value={intake.business.email} />
            <CopyRow
              label="Address"
              value={[
                intake.business.street,
                intake.business.city,
                intake.business.state,
                intake.business.zip,
              ]
                .filter(Boolean)
                .join(", ")}
            />
            <CopyRow
              label="Google Business"
              value={intake.business.googleBusinessUrl}
            />
            <CopyRow label="Google Maps" value={intake.business.googleMapsUrl} />
            <CopyRow
              label="Years in business"
              value={intake.business.yearsInBusiness}
            />
          </Block>

          <Block title="Category">
            <CopyRow
              label="Primary"
              value={intake.category.primaryCategoryTitle}
            />
            <CopyRow
              label="Specialties"
              value={intake.category.specialtyTitles.join(", ")}
            />
            <CopyRow label="Other" value={intake.category.specialtyOther} />
          </Block>

          <Block title="Content">
            <CopyRow label="Headline" value={intake.content.headline} />
            <CopyRow
              label="Short description"
              value={intake.content.shortDescription}
            />
            <CopyRow
              label="Full description"
              value={intake.content.fullDescription}
            />
            <CopyRow label="Services" value={intake.content.mainServices} />
            <CopyRow label="Why choose us" value={intake.content.whyChooseUs} />
            <CopyRow label="Areas served" value={intake.content.areasServed} />
            <CopyRow label="Languages" value={intake.content.languages} />
            <CopyRow label="Offers" value={intake.content.specialOffers} />
            <CopyRow label="Notes" value={intake.content.anythingElse} />
          </Block>

          <Block title="CTA & social">
            <CopyRow label="Primary CTA" value={intake.cta.primaryCta} />
            <CopyRow label="Booking URL" value={intake.cta.bookingUrl} />
            <CopyRow label="Quote URL" value={intake.cta.quoteUrl} />
            <CopyRow label="Order URL" value={intake.cta.orderUrl} />
            <CopyRow label="Facebook" value={intake.social.facebook} />
            <CopyRow label="Instagram" value={intake.social.instagram} />
            <CopyRow label="LinkedIn" value={intake.social.linkedin} />
            <CopyRow label="TikTok" value={intake.social.tiktok} />
            <CopyRow label="YouTube" value={intake.social.youtube} />
            <CopyRow label="X" value={intake.social.x} />
          </Block>

          <Block title="Hours">
            <CopyRow
              label="By appointment"
              value={intake.hours.byAppointmentOnly ? "Yes" : "No"}
            />
            {intake.hours.schedule.map((day) => (
              <CopyRow
                key={day.day}
                label={day.day}
                value={
                  day.closed
                    ? "Closed"
                    : `${day.open ?? "—"} – ${day.close ?? "—"}`
                }
              />
            ))}
          </Block>

          <Block title="Media">
            <MediaLink label="Logo" asset={intake.media.logo} />
            <MediaLink label="Cover" asset={intake.media.cover} />
            <MediaLink label="Owner photo" asset={intake.media.ownerPhoto} />
            <MediaLink label="Promo" asset={intake.media.promoImage} />
            {intake.media.gallery.map((asset, index) => (
              <MediaLink
                key={`${asset.url}-${index}`}
                label={`Gallery ${index + 1}`}
                asset={asset}
              />
            ))}
            <CopyRow label="Video URL" value={intake.media.videoUrl} />
            <CopyRow
              label="YouTube/Vimeo"
              value={intake.media.youtubeOrVimeoUrl}
            />
          </Block>

          <Block title="Realtor">
            {Object.entries(intake.realtor).map(([key, value]) => (
              <CopyRow key={key} label={key} value={value} />
            ))}
          </Block>

          <Block title="Package extras">
            <CopyRow
              label="Homepage headline"
              value={intake.packageExtras.homepageHeadline}
            />
            <CopyRow
              label="Homepage dates"
              value={intake.packageExtras.homepageCampaignDates}
            />
            <MediaLink
              label="Homepage promo"
              asset={intake.packageExtras.homepagePromoImage}
            />
            <CopyRow
              label="Category leader note"
              value={intake.packageExtras.categoryLeaderNote}
            />
            <CopyRow
              label="Newsletter headline"
              value={intake.packageExtras.newsletterHeadline}
            />
            <CopyRow
              label="Newsletter copy"
              value={intake.packageExtras.newsletterCopy}
            />
            <CopyRow
              label="Newsletter date"
              value={intake.packageExtras.newsletterDate}
            />
            <CopyRow
              label="Newsletter CTA"
              value={intake.packageExtras.newsletterCtaUrl}
            />
            <MediaLink
              label="Newsletter image"
              asset={intake.packageExtras.newsletterImage}
            />
          </Block>

          <Block title="Payment & flags">
            <CopyRow label="Payment email" value={intake.stripePaymentEmail} />
            <CopyRow
              label="Payment reference"
              value={intake.stripePaymentReference}
            />
            <CopyRow
              label="SEO authorization"
              value={intake.seoAuthorization ? "Yes" : "No"}
            />
            <CopyRow
              label="Confirmation"
              value={intake.confirmation ? "Yes" : "No"}
            />
            <CopyRow label="Submission ID" value={intake.id} />
          </Block>
        </div>
      </div>
    </section>
  );
}

function Block({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-sm border border-sand-dark/50 bg-cream p-4 sm:p-5">
      <h2 className="font-display text-xl text-navy">{title}</h2>
      <dl className="mt-3 space-y-2">{children}</dl>
    </div>
  );
}

function CopyRow({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  if (!value) return null;
  return (
    <div className="grid gap-1 sm:grid-cols-[160px_1fr]">
      <dt className="text-xs font-semibold uppercase tracking-wide text-navy/50">
        {label}
      </dt>
      <dd className="whitespace-pre-wrap break-words text-sm text-navy">
        {value}
      </dd>
    </div>
  );
}

function MediaLink({
  label,
  asset,
}: {
  label: string;
  asset?: MediaAsset | null;
}) {
  if (!asset?.url) return null;
  return (
    <div className="grid gap-1 sm:grid-cols-[160px_1fr]">
      <dt className="text-xs font-semibold uppercase tracking-wide text-navy/50">
        {label}
      </dt>
      <dd className="text-sm">
        <a
          href={asset.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-teal underline-offset-2 hover:underline"
        >
          Open file
        </a>
      </dd>
    </div>
  );
}
