import AdminLogoutButton from "@/components/AdminLogoutButton";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { getDirectoryConfig } from "@/lib/directories";
import { listOnboardings } from "@/lib/onboarding/repository";
import { ONBOARDING_STATUSES, type OnboardingStatus } from "@/lib/onboarding/types";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Business Onboarding | Admin",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ status?: string }>;
};

export default async function AdminBusinessOnboardingListPage({
  searchParams,
}: PageProps) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const params = await searchParams;
  const statusFilter =
    params.status &&
    (ONBOARDING_STATUSES as readonly string[]).includes(params.status) &&
    params.status !== "draft"
      ? (params.status as OnboardingStatus)
      : undefined;

  let rows: Awaited<ReturnType<typeof listOnboardings>> = [];
  let loadError = "";
  try {
    rows = await listOnboardings({ status: statusFilter, limit: 200 });
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load submissions.";
  }

  return (
    <section className="bg-background py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-navy">
              Business onboarding
            </h1>
            <p className="mt-1 text-sm text-navy/65">
              Review partner submissions before publishing.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin/directory-profiles" className="text-sm font-semibold text-teal underline">Directory profiles</Link>
            <AdminLogoutButton />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <FilterChip
            href="/admin/business-onboarding"
            active={!statusFilter}
            label="All"
          />
          {ONBOARDING_STATUSES.filter((s) => s !== "draft").map((status) => (
            <FilterChip
              key={status}
              href={`/admin/business-onboarding?status=${status}`}
              active={statusFilter === status}
              label={status}
            />
          ))}
        </div>

        {loadError ? (
          <p className="mt-6 text-sm text-coral">{loadError}</p>
        ) : rows.length === 0 ? (
          <p className="mt-8 text-sm text-navy/65">No submissions found.</p>
        ) : (
          <div className="mt-6 overflow-x-auto border border-sand-dark/50 bg-cream">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-sand-dark/40 text-xs uppercase tracking-wide text-navy/50">
                <tr>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Package</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Directory</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-dark/40">
                {rows.map((item) => {
                  const directory = getDirectoryConfig(item.directoryId);
                  return (
                    <tr key={item.id} className="hover:bg-background/60">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/business-onboarding/${item.id}`}
                          className="font-medium text-navy underline-offset-2 hover:underline"
                        >
                          {item.business.name || "(untitled)"}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-navy/70">
                        {item.packageLabel}
                      </td>
                      <td className="px-4 py-3 text-navy/70">
                        {item.category.primaryCategoryTitle}
                      </td>
                      <td className="px-4 py-3 text-navy/70">
                        {item.contact.name}
                        <br />
                        <span className="text-xs">{item.contact.email}</span>
                      </td>
                      <td className="px-4 py-3 text-navy/70">
                        {directory.brandName}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-navy/70">
                        {item.submissionReference}
                      </td>
                      <td className="px-4 py-3 text-xs text-navy/55">
                        {item.submittedAt
                          ? new Date(item.submittedAt).toLocaleString()
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-xs uppercase tracking-wide text-teal">
                        {item.status}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function FilterChip({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      href={href}
      className={`rounded-sm border px-3 py-1.5 text-xs ${
        active
          ? "border-teal bg-teal/15 text-navy"
          : "border-sand-dark bg-cream text-navy/70"
      }`}
    >
      {label}
    </Link>
  );
}
