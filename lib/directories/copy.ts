/**
 * Serializable directory copy — plain strings only (no functions).
 * Use `{brandName}` / `{businessName}` placeholders where needed.
 */
export type DirectoryCopy = {
  onboardingTitleTemplate: string;
  onboardingSubtitle: string;
  paymentNote: string;
  seoAuthorizationLabelTemplate: string;
  publishingAuthorizationLabelTemplate: string;
  reviewDisclaimer: string;
  successTitle: string;
  successBodyTemplate: string;
  customerEmailSubjectTemplate: string;
  customerEmailBody: string;
  internalEmailSubjectTemplate: string;
  packageNotSpecified: string;
  categoryLeaderAcknowledgmentText: string;
};

export type DirectoryCopyVars = {
  brandName?: string;
  businessName?: string;
};

/** Fill `{token}` placeholders in a directory copy template. */
export function fillDirectoryCopy(
  template: string,
  vars: DirectoryCopyVars,
): string {
  return template.replace(/\{(brandName|businessName)\}/g, (_match, key) => {
    const value = vars[key as keyof DirectoryCopyVars];
    return value ?? "";
  });
}
