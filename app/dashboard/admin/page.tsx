import type { Metadata } from "next"

import { requireRole } from "@/lib/core/server"

import { AdminDashboardView } from "./_components/admin-dashboard-view"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin Dashboard · Hireloop",
  description:
    "Moderate job posts, follow payments, and monitor the whole Hireloop platform.",
}

export default async function AdminDashboardPage() {
  // The layout already checks this; the page repeats it so it can never fetch
  // platform data for a non-admin session.
  await requireRole("admin")

  return <AdminDashboardView />
}
