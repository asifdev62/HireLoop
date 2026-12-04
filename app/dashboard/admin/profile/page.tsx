import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Sparkles } from "lucide-react"

import type { AdminProfileStats } from "@/lib/admin-types"
import { requireRole } from "@/lib/core/server"
import { readProfile, type SeekerProfile } from "@/lib/profile"
import { getAdminProfile } from "@/lib/server/admin-data"

import { AdminProfileExperience } from "./_components/admin-profile-experience"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin Profile · Hireloop",
  description:
    "View and update your admin profile, contact details, and links on Hireloop.",
}

export default async function AdminProfilePage() {
  const session = await requireRole("admin")

  let profile: SeekerProfile
  let email = session.user.email ?? ""
  let memberSince = "—"
  let stats: AdminProfileStats = { users: 0, jobs: 0, payments: 0 }

  try {
    const payload = await getAdminProfile(session.user.id)

    profile = payload.profile
    email = payload.email || email
    memberSince = payload.memberSince
    stats = payload.stats
  } catch (error) {
    console.error("Failed to load the admin profile:", error)

    // The session already carries the profile fields, so a database hiccup
    // should not break the page.
    profile = readProfile(
      session.user as unknown as Record<string, unknown>
    )

    const createdAt = new Date(session.user.createdAt)

    if (!Number.isNaN(createdAt.getTime())) {
      memberSince = createdAt.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pt-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C65FF]/30 bg-[#7C65FF]/10 px-3 py-1 text-[11px] font-medium text-[#C3BCFF]">
              <Sparkles className="size-3" aria-hidden="true" />
              Admin profile
            </span>

            <h1 className="mt-3 text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
              This is your admin profile.
            </h1>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-zinc-400">
              Your contact details, links, and intro in one place. Press edit
              whenever you want to update how teammates see you.
            </p>
          </div>

          <Link
            href="/dashboard/admin"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg px-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none sm:self-auto"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to dashboard
          </Link>
        </header>

        <AdminProfileExperience
          initialProfile={profile}
          email={email}
          memberSince={memberSince}
          stats={stats}
        />
      </div>
    </div>
  )
}
