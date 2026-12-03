import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Sparkles } from "lucide-react"

import { getRecruiterApplicationsAction } from "@/lib/actions/application-actions"
import { getMyJobsCountAction } from "@/lib/actions/job-actions"
import { getPremiumStatusAction } from "@/lib/actions/users"
import { requireUser } from "@/lib/core/server"
import { readProfile } from "@/lib/profile"

import { RecruiterProfileExperience } from "./_components/recruiter-profile-experience"

export const metadata: Metadata = {
  title: "My Profile · Recruiter · Hireloop",
  description:
    "View and update your recruiter profile, company information, and photo on Hireloop.",
}

export default async function RecruiterProfilePage() {
  const session = await requireUser()
  const profile = readProfile(
    session.user as unknown as Record<string, unknown>
  )

  const memberSince = new Date(session.user.createdAt).toLocaleDateString(
    "en-US",
    { month: "short", year: "numeric" }
  )

  const [jobsCount, applications, premiumResult] = await Promise.all([
    getMyJobsCountAction().catch((error) => {
      console.error("Failed to count recruiter jobs for profile:", error)
      return null
    }),
    getRecruiterApplicationsAction().catch((error) => {
      console.error("Failed to count recruiter applications for profile:", error)
      return null
    }),
    getPremiumStatusAction().catch((error) => {
      console.error("Failed to read recruiter plan status:", error)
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
              Your recruiter profile.
            </h1>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-zinc-400">
              Manage your personal details, company brand, and hiring focus. Press
              edit whenever you want to update your information or photo.
            </p>
          </div>

          <Link
            href="/dashboard/recruiter"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-lg px-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none sm:self-auto"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to dashboard
          </Link>
        </header>

        <RecruiterProfileExperience
          initialProfile={profile}
          email={session.user.email}
          memberSince={memberSince}
          isPremium={premiumResult?.premium === true}
          stats={{
            jobs: jobsCount,
            applications: applications === null ? null : applications.length,
          }}
        />
      </div>
    </div>
  )
}
