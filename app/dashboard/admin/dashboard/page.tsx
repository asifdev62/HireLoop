import { redirect } from "next/navigation"

/** `/dashboard/admin/dashboard` is kept as a friendly alias. */
export default function AdminDashboardAliasPage() {
  redirect("/dashboard/admin")
}
