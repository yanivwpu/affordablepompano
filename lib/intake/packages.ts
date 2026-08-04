import {
  getAdvertisePackageLabel,
  isValidAdvertisePackageId,
  resolvePackageId,
} from "@/lib/advertise";

/** Intake URL aliases → canonical advertise package IDs */
export const intakePackageAliases: Record<string, string> = {
  standard: "business-listing",
  featured: "featured-business",
};

export const INTAKE_PACKAGE_NOT_SPECIFIED = "Not specified";

export function resolveIntakePackageId(
  raw: string | null | undefined,
): string {
  if (!raw?.trim()) return INTAKE_PACKAGE_NOT_SPECIFIED;
  const trimmed = raw.trim();
  const aliased = intakePackageAliases[trimmed] ?? trimmed;
  const resolved = resolvePackageId(aliased);
  if (!isValidAdvertisePackageId(resolved) && resolved !== aliased) {
    // resolvePackageId may pass through invalid ids
  }
  if (isValidAdvertisePackageId(resolved) || isValidAdvertisePackageId(aliased)) {
    return resolvePackageId(aliased);
  }
  return INTAKE_PACKAGE_NOT_SPECIFIED;
}

export function getIntakePackageLabel(packageId: string): string {
  if (packageId === INTAKE_PACKAGE_NOT_SPECIFIED) {
    return INTAKE_PACKAGE_NOT_SPECIFIED;
  }
  if (!isValidAdvertisePackageId(packageId)) {
    return INTAKE_PACKAGE_NOT_SPECIFIED;
  }
  return getAdvertisePackageLabel(packageId);
}
