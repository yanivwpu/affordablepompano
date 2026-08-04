import AdminLogoutButton from "@/components/AdminLogoutButton";
import AdminOnboardingStatusForm from "@/components/AdminOnboardingStatusForm";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getDirectoryConfig } from "@/lib/directories";
import { getOnboardingById } from "@/lib/onboarding/repository";
import type { MediaAsset, OnboardingRecord } from "@/lib/onboarding/types";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";

export const metadata = {
  title: "Onboarding Detail | Admin",
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminOnboardingDetailPage({ params }: PageProps) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const { id } = await params;
  let record: OnboardingRecord | null = null;
  try {
    record = await getOnboardingById(id);
  } catch {
    record = null;
  }
  if (!record || record.status === "draft") notFound();

  const directory = getDirectoryConfig(record.directoryId);

  return (
    <section className="bg-background py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/business-onboarding"
            className="text-sm text-teal underline-offset-2 hover:underline"
          >
            ← All submissions
          </Link>
          <AdminLogoutButton />
        </div>

        <h1 className="font-display mt-4 text-3xl text-navy">
          {record.business.name}
        </h1>
        <p className="mt-1 text-sm text-navy/65">
          {record.submissionReference} · {record.packageLabel} ·{" "}
          {directory.brandName}
        </p>

        <div className="mt-6 rounded-sm border border-sand-dark/50 bg-cream p-4">
          <AdminOnboardingStatusForm
            id={record.id}
            currentStatus={record.status}
            internalNotes={record.internalNotes}
          />
        </div>

        <div className="mt-8 space-y-6">
          <Block title="Contact">
            <CopyRow label="Name" value={record.contact.name} />
            <CopyRow label="Email" value={record.contact.email} />
            <CopyRow label="Phone" value={record.contact.phone} />
            <CopyRow label="Title" value={record.contact.jobTitle} />
            <CopyRow label="Payment email" value={record.paymentEmail} />
            <CopyRow label="Payment ref" value={record.paymentReference} />
          </Block>

          <Block title="Business">
            <CopyRow label="Name" value={record.business.name} />
            <CopyRow label="Legal name" value={record.business.legalName} />
            <CopyRow label="Website" value={record.business.website} link />
            <CopyRow label="Email" value={record.business.email} />
            <CopyRow label="Phone" value={record.business.phone} />
            <CopyRow
              label="Address hidden"
              value={record.business.hideStreetAddress ? "Yes" : "No"}
            />
            <CopyRow
              label="Address"
              value={[
                record.business.street,
                record.business.suite,
                record.business.city,
                record.business.state,
                record.business.zip,
              ]
                .filter(Boolean)
                .join(", ")}
            />
            <CopyRow
              label="Google Business"
              value={record.business.googleBusinessUrl}
              link
            />
            <CopyRow
              label="Google Maps"
              value={record.business.googleMapsUrl}
              link
            />
            <CopyRow
              label="Year established"
              value={record.business.yearEstablished}
            />
            <CopyRow label="Languages" value={record.business.languages} />
          </Block>

          <Block title="Category">
            <CopyRow
              label="Primary"
              value={record.category.primaryCategoryTitle}
            />
            <CopyRow
              label="Specialties"
              value={record.category.specialtyTitles.join(", ")}
            />
            <CopyRow
              label="Secondary"
              value={record.category.secondaryCategoryTitle}
            />
            <CopyRow label="Other" value={record.category.otherText} />
          </Block>

          <Block title="Content">
            <CopyRow label="Headline" value={record.content.headline} />
            <CopyRow
              label="Short description"
              value={record.content.shortDescription}
            />
            <CopyRow
              label="Full description"
              value={record.content.fullDescription}
            />
            <CopyRow
              label="Services overview"
              value={record.content.primaryServicesText}
            />
            <CopyRow label="Why choose us" value={record.content.whyChooseUs} />
            <CopyRow
              label="Service areas"
              value={record.content.serviceAreas}
            />
            <CopyRow
              label="Certifications"
              value={record.content.certifications}
            />
            <CopyRow label="Awards" value={record.content.awards} />
            <CopyRow label="Offers" value={record.content.specialOffers} />
            <CopyRow label="Notes" value={record.content.anythingElse} />
          </Block>

          <Block title="Services">
            {record.services.length === 0 ? (
              <p className="text-sm text-navy/50">None</p>
            ) : (
              record.services.map((service, index) => (
                <div key={index} className="border-b border-sand-dark/30 py-2">
                  <CopyRow label="Name" value={service.name} />
                  <CopyRow label="Description" value={service.description} />
                  <CopyRow label="URL" value={service.url} link />
                </div>
              ))
            )}
          </Block>

          <Block title="Media">
            <MediaPreview label="Logo" asset={record.media.logo} />
            <MediaPreview label="Cover" asset={record.media.cover} />
            <MediaPreview label="Owner" asset={record.media.ownerPhoto} />
            <MediaPreview label="Promo" asset={record.media.promoImage} />
            {record.media.gallery.map((asset, index) => (
              <MediaPreview
                key={`${asset.url}-${index}`}
                label={`Gallery ${index + 1}`}
                asset={asset}
              />
            ))}
            <CopyRow label="Video" value={record.media.videoUrl} link />
            <CopyRow
              label="YouTube/Vimeo"
              value={record.media.youtubeOrVimeoUrl}
              link
            />
          </Block>

          <Block title="Package details">
            {Object.entries(record.packageDetails).map(([key, value]) => {
              if (value && typeof value === "object" && "url" in value) {
                return (
                  <MediaPreview
                    key={key}
                    label={key}
                    asset={value as MediaAsset}
                  />
                );
              }
              if (typeof value === "boolean") {
                return (
                  <CopyRow
                    key={key}
                    label={key}
                    value={value ? "Yes" : "No"}
                  />
                );
              }
              return (
                <CopyRow
                  key={key}
                  label={key}
                  value={typeof value === "string" ? value : undefined}
                  link={typeof value === "string" && value.startsWith("http")}
                />
              );
            })}
          </Block>

          <Block title="Flags">
            <CopyRow
              label="SEO authorization"
              value={record.seoAuthorization ? "Yes" : "No"}
            />
            <CopyRow
              label="Publishing authorization"
              value={record.publishingAuthorization ? "Yes" : "No"}
            />
          </Block>
        </div>
      </div>
    </section>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-sm border border-sand-dark/50 bg-cream p-4 sm:p-5">
      <h2 className="font-display text-xl text-navy">{title}</h2>
      <div className="mt-3 space-y-2">{children}</div>
    </div>
  );
}

function CopyRow({
  label,
  value,
  link,
}: {
  label: string;
  value?: string | null;
  link?: boolean;
}) {
  if (!value) return null;
  return (
    <div className="grid gap-1 sm:grid-cols-[160px_1fr]">
      <dt className="text-xs font-semibold uppercase tracking-wide text-navy/50">
        {label}
      </dt>
      <dd className="break-words text-sm text-navy">
        {link ? (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal underline-offset-2 hover:underline"
          >
            {value}
          </a>
        ) : (
          <span className="whitespace-pre-wrap">{value}</span>
        )}
      </dd>
    </div>
  );
}

function MediaPreview({
  label,
  asset,
}: {
  label: string;
  asset?: MediaAsset | null;
}) {
  if (!asset?.url) return null;
  return (
    <div className="grid gap-2 sm:grid-cols-[160px_1fr]">
      <dt className="text-xs font-semibold uppercase tracking-wide text-navy/50">
        {label}
      </dt>
      <dd>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset.url}
          alt=""
          className="mb-2 h-24 w-auto rounded-sm border border-sand-dark/40 object-cover"
        />
        <a
          href={asset.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-teal underline-offset-2 hover:underline"
        >
          Open file
        </a>
      </dd>
    </div>
  );
}
