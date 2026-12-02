import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  CalendarClock,
  CheckCircle2,
  CircleDashed,
  FileText,
  MapPin,
  Send,
  Sparkles,
  UserRound,
  Zap,
} from "lucide-react"

import type { Job } from "@/app/dashboard/recruiter/_data/jobData"
import { getStatus } from "@/app/dashboard/recruiter/_data/jobData"
import { ApplicationStatusBadge } from "@/components/application-status-badge"
import { getMyApplicationsAction } from "@/lib/actions/application-actions"
import type {
  ApplicationStatus,
  JobApplication,
} from "@/lib/actions/applications"
import { getJobs } from "@/lib/api/jobs"
import { getSavedJobs } from "@/lib/api/saved-jobs"
import { avatarClass, formatAppliedAgo } from "@/lib/application-display"
import { requireUser } from "@/lib/core/server"
import {
  getFirstName,
  getProfileCompleteness,
  parseSkills,
  readProfile,
  safeImageUrl,
} from "@/lib/profile"

import { RecommendedJobs } from "./_components/recommended-jobs"

export const metadata: Metadata = {
  title: "Student Dashboard · Hireloop",
  description:
    "Everything you have applied to, saved, and achieved on Hireloop in one place.",
}

const PIPELINE: {
  status: ApplicationStatus
  bar: string
  dot: string
}[] = [
  { status: "Applied", bar: "bg-zinc-500", dot: "bg-zinc-400" },
  { status: "Review", bar: "bg-amber-400", dot: "bg-amber-400" },
  { status: "Shortlisted", bar: "bg-sky-400", dot: "bg-sky-400" },
  { status: "Interview", bar: "bg-[#7C65FF]", dot: "bg-[#7C65FF]" },
  { status: "Offered", bar: "bg-emerald-400", dot: "bg-emerald-400" },
  { status: "Rejected", bar: "bg-rose-400", dot: "bg-rose-400" },
]

const IN_REVIEW: ApplicationStatus[] = ["Review", "Shortlisted"]
const INTERVIEWING: ApplicationStatus[] = ["Interview", "Offered"]

function toJobList(data: unknown): Job[] {
  if (Array.isArray(data)) return data as Job[]

  if (
    data &&
    typeof data === "object" &&
    Array.isArray((data as { jobs?: unknown }).jobs)
  ) {
    return (data as { jobs: Job[] }).jobs
  }

  return []
}

function timeOf(value?: string) {
  if (!value) return 0

  const time = new Date(value).getTime()

  return Number.isFinite(time) ? time : 0
}

function jobId(job: Job) {
  return job._id || job.id || ""
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: typeof Send
  label: string
  value: number
  hint: string
  accent: string
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4 transition-colors hover:border-white/15">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 size-24 rounded-full opacity-30 blur-2xl transition-opacity group-hover:opacity-60"
        style={{ background: accent }}
      />

      <div className="relative flex items-center justify-between gap-2">
        <span className="text-[10px] font-medium tracking-[0.14em] text-zinc-500 uppercase">
          {label}
        </span>
        <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
      </div>

      <p className="relative mt-3 text-2xl font-semibold tracking-tight text-white">
        {value.toLocaleString()}
      </p>
      <p className="relative mt-0.5 truncate text-[11px] text-zinc-500">
        {hint}
      </p>
    </div>
  )
}

function PanelHeader({
  icon: Icon,
  title,
  hint,
  href,
  linkLabel,
}: {
  icon: typeof Send
  title: string
  hint?: string
  href?: string
  linkLabel?: string
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
          <Icon className="size-3.5" aria-hidden="true" />
        </span>

        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {hint ? (
            <p className="mt-0.5 text-[11px] text-zinc-500">{hint}</p>
          ) : null}
        </div>
      </div>

      {href && linkLabel ? (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-1.5 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none"
        >
          {linkLabel}
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  )
}

export default async function SeekerDashboardPage() {
  const session = await requireUser()
  const profile = readProfile(
    session.user as unknown as Record<string, unknown>
  )
  const completeness = getProfileCompleteness(profile)
  const skills = parseSkills(profile.skills)
  const profileImage = safeImageUrl(profile.image)

  const [applicationsResult, savedJobsResult, jobsResult] = await Promise.all([
    getMyApplicationsAction().catch((error) => {
      console.error("Failed to load dashboard applications:", error)
      return null
    }),
    getSavedJobs().catch((error) => {
      console.error("Failed to load dashboard saved jobs:", error)
      return null
    }),
    getJobs("").catch((error) => {
      console.error("Failed to load dashboard jobs:", error)
      return null
    }),
  ])

  const applications = [...(applicationsResult ?? [])].sort(
    (a, b) => timeOf(b.appliedAt) - timeOf(a.appliedAt)
  )
  const savedJobs = [...(savedJobsResult ?? [])].sort(
    (a, b) => timeOf(b.savedAt) - timeOf(a.savedAt)
  )

  const activeApplications = applications.filter(
    (application) => !application.archived
  )

  const countOf = (statuses: ApplicationStatus[]) =>
    activeApplications.filter((application) =>
      statuses.includes(application.status)
    ).length

  const stats = [
    {
      label: "Applications sent",
      value: applications.length,
      hint: `${activeApplications.length} still in progress`,
      icon: Send,
      accent: "rgba(124,101,255,0.55)",
    },
    {
      label: "In review",
      value: countOf(IN_REVIEW),
      hint: "being considered",
      icon: FileText,
      accent: "rgba(56,189,248,0.5)",
    },
    {
      label: "Interviews",
      value: countOf(INTERVIEWING),
      hint: "interviews or offers",
      icon: CalendarClock,
      accent: "rgba(251,191,36,0.5)",
    },
    {
      label: "Saved jobs",
      value: savedJobs.length,
      hint: "kept for later",
      icon: Bookmark,
      accent: "rgba(52,211,153,0.45)",
    },
  ]

  const pipelineMax = Math.max(
    1,
    ...PIPELINE.map(
      ({ status }) =>
        activeApplications.filter(
          (application) => application.status === status
        ).length
    )
  )

  const appliedJobIds = new Set(
    applications.map((application) => application.jobId)
  )
  const savedJobIds = savedJobs.map((job) => jobId(job)).filter(Boolean)

  const recommendedJobs = toJobList(jobsResult)
    .filter((job) => {
      const id = jobId(job)

      if (!id || getStatus(job) === "Expired") return false
      if (appliedJobIds.has(id)) return false

      return !savedJobIds.includes(id)
    })
    .slice(0, 3)

  type Activity = {
    id: string
    title: string
    meta: string
    at: number
    href: string
    tone: "applied" | "saved" | "moved"
  }

  const activity: Activity[] = [
    ...applications.flatMap<Activity>((application: JobApplication) => {
      const base = application._id ?? application.jobId
      const href = `/browse-jobs/${application.jobId}`
      const items: Activity[] = [
        {
          id: `applied-${base}`,
          title: `Applied to ${application.jobTitle}`,
          meta: application.companyName,
          at: timeOf(application.appliedAt),
          href,
          tone: "applied",
        },
      ]

      if (application.status !== "Applied") {
        items.push({
          id: `moved-${base}`,
          title: `Moved to ${application.status}`,
          meta: `${application.jobTitle} · ${application.companyName}`,
          at: timeOf(application.updatedAt ?? application.appliedAt),
          href,
          tone: "moved",
        })
      }

      return items
    }),
    ...savedJobs.flatMap<Activity>((job) => {
      if (!job.savedAt) return []

      return [
        {
          id: `saved-${jobId(job)}`,
          title: `Saved ${job.title}`,
          meta: job.companyName,
          at: timeOf(job.savedAt),
          href: `/browse-jobs/${jobId(job)}`,
          tone: "saved",
        },
      ]
    }),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 6)

  const latestApplications = activeApplications.slice(0, 5)
  const savedPreview = savedJobs.slice(0, 4)

  const feedback = [
    applicationsResult === null
      ? "Applications could not be loaded right now."
      : null,
    savedJobsResult === null
      ? "Saved jobs could not be loaded right now."
      : null,
    jobsResult === null
      ? "Recommended jobs could not be loaded right now."
      : null,
  ].filter(Boolean)

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pt-6">
        {/* Hero ----------------------------------------------------------- */}
        <section className="relative isolate overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0C0C11] px-5 py-8 sm:px-8 sm:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,101,255,0.28),transparent_55%),radial-gradient(ellipse_at_80%_120%,rgba(56,189,248,0.18),transparent_60%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)] [background-size:36px_36px] opacity-[0.12]"
          />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C65FF]/30 bg-[#7C65FF]/10 px-3 py-1 text-[11px] font-medium text-[#C3BCFF]">
                <Sparkles className="size-3" aria-hidden="true" />
                Student dashboard
              </span>

              <h1 className="mt-4 max-w-2xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                Welcome back,{" "}
                <span className="bg-gradient-to-r from-[#C3BCFF] via-[#8B7BFF] to-[#38BDF8] bg-clip-text text-transparent">
                  {getFirstName(profile.name || session.user.email)}
                </span>
                .
              </h1>

              <p className="mt-2.5 max-w-xl text-sm leading-6 text-zinc-400">
                {applications.length > 0
                  ? `You have sent ${applications.length.toLocaleString()} ${
                      applications.length === 1 ? "application" : "applications"
                    } and saved ${savedJobs.length.toLocaleString()} ${
                      savedJobs.length === 1 ? "job" : "jobs"
                    }. Here is everything you have done so far.`
                  : "Your journey starts with one application. Browse open roles, save the good ones, and track every step here."}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Link
                  href="/dashboard/seeker/jobs"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none"
                >
                  <Zap className="size-3.5" aria-hidden="true" />
                  Find your next role
                </Link>

                <Link
                  href="/dashboard/seeker/profile"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none"
                >
                  <UserRound className="size-3.5" aria-hidden="true" />
                  {completeness.percent === 100
                    ? "View profile"
                    : "Complete your profile"}
                </Link>
              </div>
            </div>

            {/* Profile completion ----------------------------------------- */}
            <div className="w-full shrink-0 rounded-2xl border border-white/[0.08] bg-[#111116]/80 p-4 backdrop-blur sm:max-w-xs lg:w-72">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] font-medium tracking-[0.14em] text-zinc-500 uppercase">
                  Profile strength
                </p>
                <span className="text-sm font-semibold text-white">
                  {completeness.percent}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={completeness.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Profile completeness"
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7C65FF] to-[#38BDF8]"
                  style={{ width: `${completeness.percent}%` }}
                />
              </div>

              <p className="mt-2.5 text-[11px] leading-5 text-zinc-500">
                {completeness.missing.length === 0
                  ? "Your profile is complete. Recruiters can see the full picture."
                  : `${completeness.missing
                      .slice(0, 2)
                      .join(
                        " and "
                      )} still missing. A complete profile gets more replies.`}
              </p>
            </div>
          </div>
        </section>

        {feedback.length > 0 ? (
          <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-[11px] text-amber-200/90">
            {feedback.join(" ")}
          </div>
        ) : null}

        {/* Stats ---------------------------------------------------------- */}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatCard
              key={stat.label}
              icon={stat.icon}
              label={stat.label}
              value={stat.value}
              hint={stat.hint}
              accent={stat.accent}
            />
          ))}
        </div>

        {/* Main grid ------------------------------------------------------ */}
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-5">
            {/* Pipeline -------------------------------------------------- */}
            <section
              aria-label="Application pipeline"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <PanelHeader
                icon={BriefcaseBusiness}
                title="Application pipeline"
                hint={`${activeApplications.length} active ${
                  activeApplications.length === 1
                    ? "application"
                    : "applications"
                }`}
                href="/dashboard/seeker/applications"
                linkLabel="View all"
              />

              {activeApplications.length === 0 ? (
                <div className="p-8 text-center">
                  <span className="mx-auto flex size-11 items-center justify-center rounded-2xl border border-[#7C65FF]/25 bg-[#7C65FF]/10 text-[#C3BCFF]">
                    <CircleDashed className="size-5" aria-hidden="true" />
                  </span>

                  <h3 className="mt-3 text-sm font-semibold text-white">
                    No applications yet
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-zinc-500">
                    Once you apply, every stage from review to offer shows up
                    here.
                  </p>

                  <Link
                    href="/dashboard/seeker/jobs"
                    className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF]"
                  >
                    Browse jobs
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-5 gap-y-4 p-4 sm:grid-cols-3 sm:p-5">
                  {PIPELINE.map(({ status, bar, dot }) => {
                    const count = countOf([status])

                    return (
                      <div key={status}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
                            <span
                              aria-hidden="true"
                              className={`size-1.5 rounded-full ${dot}`}
                            />
                            {status}
                          </span>
                          <span className="text-xs font-semibold text-white">
                            {count}
                          </span>
                        </div>

                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className={`h-full rounded-full ${bar}`}
                            style={{
                              width: `${Math.round((count / pipelineMax) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>

            {/* Recent applications --------------------------------------- */}
            <section
              aria-label="Recent applications"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <PanelHeader
                icon={FileText}
                title="Recent applications"
                hint="What you applied to most recently"
                href="/dashboard/seeker/applications"
                linkLabel="All applications"
              />

              {latestApplications.length === 0 ? (
                <p className="px-5 py-8 text-center text-xs text-zinc-500">
                  No applications yet. Jobs you apply to will appear here.
                </p>
              ) : (
                <ul className="divide-y divide-white/[0.06]">
                  {latestApplications.map((application) => (
                    <li key={application._id ?? application.jobId}>
                      <Link
                        href={`/browse-jobs/${application.jobId}`}
                        className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.02] focus-visible:bg-white/[0.03] focus-visible:outline-none sm:px-5"
                      >
                        <span
                          aria-hidden="true"
                          className={`flex size-9 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold ${avatarClass(
                            application.companyName
                          )}`}
                        >
                          {application.companyName.charAt(0).toUpperCase() ||
                            "J"}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-white">
                            {application.jobTitle}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-zinc-500">
                            <span className="truncate">
                              {application.companyName}
                            </span>
                            <span aria-hidden="true">•</span>
                            <span className="shrink-0">
                              {formatAppliedAgo(application.appliedAt)}
                            </span>
                          </p>
                        </div>

                        <ApplicationStatusBadge status={application.status} />
                        <ArrowUpRight
                          className="hidden size-3.5 shrink-0 text-zinc-600 sm:block"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Right column ---------------------------------------------- */}
          <aside className="min-w-0 space-y-5">
            {/* Profile snapshot ---------------------------------------- */}
            <section
              aria-label="Your profile"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <div className="relative h-20 overflow-hidden bg-[radial-gradient(ellipse_at_top_left,rgba(124,101,255,0.45),transparent_70%),radial-gradient(ellipse_at_80%_120%,rgba(56,189,248,0.3),transparent_60%)]">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.08]"
                />
              </div>

              <div className="px-4 pb-4">
                <div className="-mt-7 flex items-end justify-between gap-3">
                  {profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profileImage}
                      alt=""
                      className="size-14 rounded-2xl border border-white/10 bg-[#0F0F13] object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className={`flex size-14 items-center justify-center rounded-2xl border text-lg font-semibold ${avatarClass(
                        profile.name || session.user.email
                      )}`}
                    >
                      {(profile.name || session.user.email)
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  )}

                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                    Student
                  </span>
                </div>

                <h2 className="mt-3 truncate text-sm font-semibold text-white">
                  {profile.name || "Your name"}
                </h2>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-zinc-400">
                  {profile.headline ||
                    "Add a headline so recruiters know what you do."}
                </p>

                <div className="mt-2.5 space-y-1 text-[11px] text-zinc-500">
                  <p className="flex items-center gap-1.5 truncate">
                    <MapPin className="size-3 shrink-0" aria-hidden="true" />
                    {profile.location || "Location not set"}
                  </p>
                  <p className="truncate">{session.user.email}</p>
                </div>

                {skills.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-300"
                      >
                        {skill}
                      </span>
                    ))}
                    {skills.length > 4 ? (
                      <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-500">
                        +{skills.length - 4}
                      </span>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-3 border-t border-white/[0.06] pt-3">
                  <div className="flex items-center justify-between text-[10px] text-zinc-500">
                    <span>Profile strength</span>
                    <span className="font-medium text-zinc-300">
                      {completeness.completed}/{completeness.total} done
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-[#7C65FF]"
                      style={{ width: `${completeness.percent}%` }}
                    />
                  </div>
                </div>

                <Link
                  href="/dashboard/seeker/profile"
                  className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none"
                >
                  <UserRound className="size-3.5" aria-hidden="true" />
                  Edit profile
                </Link>
              </div>
            </section>

            {/* Saved jobs ---------------------------------------------- */}
            <section
              aria-label="Saved jobs"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <PanelHeader
                icon={Bookmark}
                title="Saved jobs"
                hint={`${savedJobs.length} kept for later`}
                href="/dashboard/seeker/saved-jobs"
                linkLabel="See all"
              />

              {savedPreview.length === 0 ? (
                <p className="px-4 py-6 text-center text-[11px] leading-5 text-zinc-500">
                  Nothing saved yet. Bookmark a job and it will wait for you
                  here.
                </p>
              ) : (
                <ul className="divide-y divide-white/[0.06]">
                  {savedPreview.map((job) => (
                    <li key={jobId(job)}>
                      <Link
                        href={`/browse-jobs/${jobId(job)}`}
                        className="flex items-center gap-2.5 px-4 py-2.5 transition-colors hover:bg-white/[0.02]"
                      >
                        <span
                          aria-hidden="true"
                          className={`flex size-8 shrink-0 items-center justify-center rounded-lg border text-[11px] font-semibold ${avatarClass(
                            job.companyName
                          )}`}
                        >
                          {job.companyName.charAt(0).toUpperCase() || "J"}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-white">
                            {job.title}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                            {job.companyName} ·{" "}
                            {job.isRemote ? "Remote" : job.location}
                          </p>
                        </div>

                        <ArrowUpRight
                          className="size-3.5 shrink-0 text-zinc-600"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Activity ------------------------------------------------- */}
            <section
              aria-label="Recent activity"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <PanelHeader
                icon={CheckCircle2}
                title="Recent activity"
                hint="Your latest moves"
              />

              {activity.length === 0 ? (
                <p className="px-4 py-6 text-center text-[11px] leading-5 text-zinc-500">
                  Your activity feed fills up as you apply and save jobs.
                </p>
              ) : (
                <ol className="p-4">
                  {activity.map((item, index) => {
                    const tone =
                      item.tone === "saved"
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                        : item.tone === "moved"
                          ? "border-sky-500/20 bg-sky-500/10 text-sky-300"
                          : "border-[#7C65FF]/25 bg-[#7C65FF]/10 text-[#C3BCFF]"

                    return (
                      <li
                        key={item.id}
                        className="relative flex gap-3 pb-4 last:pb-0"
                      >
                        {index < activity.length - 1 ? (
                          <span
                            aria-hidden="true"
                            className="absolute top-7 bottom-0 left-[13px] w-px bg-white/[0.07]"
                          />
                        ) : null}

                        <span
                          aria-hidden="true"
                          className={`relative z-10 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border ${tone}`}
                        >
                          {item.tone === "saved" ? (
                            <Bookmark className="size-3" />
                          ) : item.tone === "moved" ? (
                            <Sparkles className="size-3" />
                          ) : (
                            <Send className="size-3" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <Link
                            href={item.href}
                            className="line-clamp-2 text-[11px] leading-5 font-medium text-zinc-200 transition-colors hover:text-white"
                          >
                            {item.title}
                          </Link>
                          <p className="truncate text-[10px] text-zinc-500">
                            {item.meta}
                            {item.at > 0 ? (
                              <>
                                {" "}
                                ·{" "}
                                {formatAppliedAgo(
                                  new Date(item.at).toISOString()
                                )}
                              </>
                            ) : null}
                          </p>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              )}
            </section>
          </aside>
        </div>

        {/* Recommended ---------------------------------------------------- */}
        <section className="mt-6" aria-label="Recommended jobs">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Recommended for you
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Open roles you have not applied to or saved yet.
              </p>
            </div>

            <Link
              href="/dashboard/seeker/jobs"
              className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-white"
            >
              Browse all jobs
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          </div>

          {recommendedJobs.length > 0 ? (
            <RecommendedJobs jobs={recommendedJobs} savedJobIds={savedJobIds} />
          ) : (
            <div className="rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-8 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-zinc-500">
                <BriefcaseBusiness className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-white">
                {jobsResult === null
                  ? "Jobs are unavailable right now"
                  : "You are all caught up"}
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-zinc-500">
                {jobsResult === null
                  ? "Try again in a moment, or open the jobs page directly."
                  : "You have already seen, saved, or applied to the open roles. New jobs will show up here."}
              </p>
              <Link
                href="/dashboard/seeker/jobs"
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
              >
                Browse jobs
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
