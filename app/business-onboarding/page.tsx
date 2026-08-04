import BusinessOnboardingWizard from "@/components/onboarding/BusinessOnboardingWizard";
import {
  getDirectoryConfig,
  resolveDirectoryPackageId,
} from "@/lib/directories";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Business Onboarding | Affordable Pompano",
  description:
    "Complete your Affordable Pompano business onboarding so our team can create an accurate, professional directory listing.",
  path: "/business-onboarding",
});

type PageProps = {
  searchParams: Promise<{ package?: string; directory?: string }>;
};

export default async function BusinessOnboardingPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const directory = getDirectoryConfig(params.directory);
  const resolved = resolveDirectoryPackageId(directory, params.package);

  return (
    <section className="bg-background py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <BusinessOnboardingWizard
          directory={directory}
          initialPackageId={resolved.packageId}
          initialPackageLabel={resolved.packageLabel}
          packageSpecified={resolved.isSpecified}
        />
      </div>
    </section>
  );
}
