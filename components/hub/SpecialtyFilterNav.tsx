import type { DirectorySpecialty } from "@/lib/directory/categories";
import { businessCategoryFilterHref } from "@/lib/directory/categoryFilter";
import Link from "next/link";

type SpecialtyFilterNavProps = {
  categoryId: string;
  specialties: DirectorySpecialty[];
  selectedSpecialtyId?: string;
};

export default function SpecialtyFilterNav({
  categoryId,
  specialties,
  selectedSpecialtyId,
}: SpecialtyFilterNavProps) {
  if (specialties.length === 0) return null;

  const items = [
    { id: undefined as string | undefined, label: "All" },
    ...specialties.map((s) => ({ id: s.id, label: s.shortLabel })),
  ];

  return (
    <div
      className="mb-8 -mx-1 overflow-x-auto px-1 pb-1"
      role="navigation"
      aria-label="Specialty filters"
    >
      <ul className="flex w-max gap-2 sm:flex-wrap sm:w-auto">
        {items.map((item) => {
          const active = (selectedSpecialtyId ?? undefined) === item.id;
          return (
            <li key={item.id ?? "all"}>
              <Link
                href={businessCategoryFilterHref(categoryId, item.id)}
                className={`inline-flex whitespace-nowrap rounded-sm px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  active
                    ? "bg-teal text-cream"
                    : "border border-sand-dark/50 bg-cream text-navy/70 hover:border-teal/40 hover:text-teal"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
