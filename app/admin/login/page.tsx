import AdminLoginForm from "@/components/AdminLoginForm";
import { isAdminAuthenticated } from "@/lib/admin/auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin Login | Affordable Pompano",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin/business-onboarding");
  }

  return (
    <section className="bg-background py-16">
      <div className="mx-auto max-w-md px-4">
        <h1 className="font-display text-3xl text-navy">Admin login</h1>
        <p className="mt-2 text-sm text-navy/65">
          Password-protected onboarding review.
        </p>
        <AdminLoginForm />
      </div>
    </section>
  );
}
