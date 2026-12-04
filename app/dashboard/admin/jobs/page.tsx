import type { Metadata } from "next"

import { requireRole } from "@/lib/core/server"

import { AdminJobsView } from "./_components/admin-jobs-view"

export const metadata: Metadata = {
  title: "Job moderation · Admin · Hireloop",
  description:
    "Review every job post, then approve, reject, or send it back to pending.",
}

export const dynamic = "force-dynamic"

export default async function AdminJobsPage() {
  // The admin layout already guards this route. The page repeats the check so
  // the moderation screen can never render for a non-admin session.
  await requireRole("admin")

  return <AdminJobsView />
}
