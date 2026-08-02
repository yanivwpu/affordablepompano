/** Normalize directory category query params to a single allowed id. */
export function resolveCategoryFilterParam(
  value: string | string[] | undefined,
  allowedIds: readonly string[],
): string | undefined {
  if (value == null) return undefined;

  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate || typeof candidate !== "string") return undefined;

  const normalized = candidate.trim();
  return allowedIds.includes(normalized) ? normalized : undefined;
}

export function businessCategoryFilterHref(categoryId: string): string {
  return `/businesses?category=${encodeURIComponent(categoryId)}#business-directory`;
}
