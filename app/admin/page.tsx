import { isAdminAuthenticated } from "@/lib/admin/auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin | Affordable Pompano",
  robots: { index: false, follow: false },
};

export default async function AdminIndexPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin/business-onboarding");
  }
  redirect("/admin/login");
}
