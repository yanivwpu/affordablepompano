import ListingPurchaseSuccessClient from "@/components/ListingPurchaseSuccessClient";
import {
  getPackageCheckoutConfig,
  resolveCheckoutPackageId,
} from "@/lib/advertise/checkout";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Thank You | Affordable Pompano",
  description:
    "Thank you for choosing Affordable Pompano. Complete your business profile so our team can review and prepare your page.",
  path: "/listing-purchase-success",
});

type PageProps = {
  searchParams: Promise<{ package?: string }>;
};

export default async function ListingPurchaseSuccessPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const packageId = resolveCheckoutPackageId(params.package);
  const checkout = packageId ? getPackageCheckoutConfig(packageId) : null;

  return (
    <section className="bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <ListingPurchaseSuccessClient
          packageId={checkout?.packageId ?? null}
          packageLabel={checkout?.displayName ?? null}
          priceDisplay={checkout?.priceDisplay ?? null}
          onboardingHref={
            checkout?.onboardingPath ??
            "/business-onboarding?directory=affordable-pompano"
          }
        />
      </div>
    </section>
  );
}
