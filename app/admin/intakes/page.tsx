import AdminLogoutButton from "@/components/AdminLogoutButton";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import {
  listBusinessIntakes,
} from "@/lib/intake/repository";
import { INTAKE_STATUSES, type IntakeStatus } from "@/lib/intake/types";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Business Intakes | Admin",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<{ status?: string }>;
};

export default async function AdminIntakesPage({ searchParams }: PageProps) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const params = await searchParams;
  const statusFilter =
    params.status &&
    (INTAKE_STATUSES as readonly string[]).includes(params.status)
      ? (params.status as IntakeStatus)
      : undefined;

  let intakes: Awaited<ReturnType<typeof listBusinessIntakes>> = [];
  let loadError = "";
  try {
    intakes = await listBusinessIntakes({ status: statusFilter, limit: 200 });
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Failed to load intakes.";
  }

  return (
    <section className="bg-background py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-navy">Business intakes</h1>
            <p className="mt-1 text-sm text-navy/65">
              Review submissions before publishing.
            </p>
          </div>
          <AdminLogoutButton />
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <FilterChip href="/admin/intakes" active={!statusFilter} label="All" />
          {INTAKE_STATUSES.map((status) => (
            <FilterChip
              key={status}
              href={`/admin/intakes?status=${status}`}
              active={statusFilter === status}
              label={status}
            />
          ))}
        </div>

        {loadError ? (
          <p className="mt-6 text-sm text-coral">{loadError}</p>
        ) : intakes.length === 0 ? (
          <p className="mt-8 text-sm text-navy/65">No intakes found.</p>
        ) : (
          <ul className="mt-6 divide-y divide-sand-dark/50 border border-sand-dark/50 bg-cream">
            {intakes.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/admin/intakes/${item.id}`}
                  className="block px-4 py-4 transition hover:bg-background/70 sm:px-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium text-navy">{item.business.name}</p>
                    <p className="text-xs uppercase tracking-wide text-teal">
                      {item.status}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-navy/65">
                    {item.packageLabel} · {item.contact.name} ·{" "}
                    {item.category.primaryCategoryTitle}
                  </p>
                  <p className="mt-1 text-xs text-navy/50">
                    {new Date(item.submittedAt).toLocaleString()}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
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
