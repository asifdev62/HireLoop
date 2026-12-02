import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Sparkles } from "lucide-react"

import { getMyApplicationsCountAction } from "@/lib/actions/application-actions"
import { getSavedJobIds } from "@/lib/api/saved-jobs"
import { requireUser } from "@/lib/core/server"
import { readProfile } from "@/lib/profile"

import { ProfileExperience } from "./_components/profile-experience"

export const metadata: Metadata = {
  title: "My Profile · Hireloop",
  description:
    "See your student profile, update your details, and set your profile photo.",
}

export default async function SeekerProfilePage() {
  const session = await requireUser()
  const profile = readProfile(
    session.user as unknown as Record<string, unknown>
  )

  const memberSince = new Date(session.user.createdAt).toLocaleDateString(
    "en-US",
    { month: "short", year: "numeric" }
  )

  // Lightweight counts for the profile summary. A failed call shows "—"
  // instead of breaking the whole page.
  const [applications, savedJobIds] = await Promise.all([
    getMyApplicationsCountAction().catch((error) => {
      console.error("Failed to count applications for the profile:", error)
      return null
    }),
    getSavedJobIds().catch((error) => {
      console.error("Failed to count saved jobs for the profile:", error)
      return null
    }),
  ])

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pt-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C65FF]/30 bg-[#7C65FF]/10 px-3 py-1 text-[11px] font-medium text-[#C3BCFF]">
              <Sparkles className="size-3" aria-hidden="true" />
              My profile
            </span>

            <h1 className="mt-3 text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
              This is your profile.
            </h1>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-zinc-400">
              All your information in one place. Press edit whenever you want to
              change your details or set a new photo.
            </p>
          </div>

          <Link
            href="/dashboard/seeker"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg px-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none sm:self-auto"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to dashboard
          </Link>
        </header>

        <ProfileExperience
          initialProfile={profile}
          email={session.user.email}
          memberSince={memberSince}
          stats={{
            applications,
            savedJobs: savedJobIds === null ? null : savedJobIds.length,
          }}
        />
      </div>
    </div>
  )
}
