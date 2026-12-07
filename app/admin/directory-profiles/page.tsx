import DirectoryListingDetail from "@/components/DirectoryListingDetail";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getCategoriesForType } from "@/lib/directory";
import { getDirectoryProfiles, profileListing, type DirectoryProfileRow } from "@/lib/directory/profiles";
import Link from "next/link";
import { redirect } from "next/navigation";
import ProfileForm from "./ProfileForm";
import { innovativeModernDesignsDraft } from "./starterDraft";

export const metadata = {
  title: "Directory Profiles | Admin",
  robots: { index: false, follow: false },
};

const imdSlug = "innovative-modern-designs";
const imdDraft: DirectoryProfileRow = {
  slug: imdSlug,
  content: innovativeModernDesignsDraft,
  published: false,
  plan: "featured",
  complimentary_featured: true,
  featured_rank: 0,
};

export default async function AdminDirectoryProfilesPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; preview?: string; saved?: string }>;
}) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  const { slug, preview, saved } = await searchParams;
  let rows: DirectoryProfileRow[] = [];
  let loadError = "";
  try {
    rows = await getDirectoryProfiles(false);
    if (!process.env.DATABASE_URL?.trim()) loadError = "Configure DATABASE_URL and apply migration 003 to save profiles.";
  } catch (error) {
    console.error("Unable to load directory profiles", error);
    loadError = "Unable to load saved profiles. Check the database connection and migration 003.";
  }
  if (!rows.some((row) => row.slug === imdSlug)) rows.push(imdDraft);

  const selected = rows.find((row) => row.slug === slug);
  if (preview && selected) {
    return (
      <>
        <div className="bg-cream px-5 py-4 text-center">
          <Link className="font-semibold text-teal underline" href={`?slug=${selected.slug}`}>Return to profile editor</Link>
          <p className="mt-1 text-sm">Private preview of the saved profile or starter draft</p>
        </div>
        <DirectoryListingDetail listing={profileListing(selected)} sectionLabel="Local Businesses" sectionPath="/businesses" claimPackageId="featured-business" preview />
      </>
    );
  }

  const profile: DirectoryProfileRow = selected ?? { slug: "", content: {}, published: false, plan: "standard", complimentary_featured: false, featured_rank: 999 };

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/admin/business-onboarding" className="text-sm font-semibold text-teal underline">Business onboarding</Link>
      <h1 className="font-display mt-3 text-4xl text-navy">Directory profiles</h1>
      {loadError && <p role="status" className="mt-3 text-coral">{loadError}</p>}
      {saved === "1" && selected && <p role="status" className="mt-3 text-teal">Profile saved.</p>}
      <nav aria-label="Manage profiles" className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-teal">
        <Link href="/admin/directory-profiles">New business</Link>
        {rows.map((row) => (
          <Link key={row.slug} href={`?slug=${row.slug}`} className="underline" aria-current={row === selected ? "page" : undefined}>
            {row.content.name || row.slug} ({row.published ? "published" : "draft"})
          </Link>
        ))}
      </nav>
      {selected && (
        <Link className="mt-5 inline-block font-semibold text-teal underline" href={`?slug=${selected.slug}&preview=1`}>Preview profile</Link>
      )}
      <details className="mt-5 text-sm">
        <summary className="cursor-pointer text-teal">Category and specialty IDs</summary>
        <ul className="mt-2 space-y-1">
          {getCategoriesForType("business").map((category) => (
            <li key={category.id}><strong>{category.id}</strong> {category.specialties?.map((item) => item.id).join(", ")}</li>
          ))}
        </ul>
      </details>
      <ProfileForm key={`${profile.slug}-${profile.updated_at}`} profile={profile} />
    </section>
  );
}
