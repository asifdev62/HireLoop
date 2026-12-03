import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleDashed,
  Crown,
  FileText,
  Globe,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react"

import { ApplicationStatusBadge } from "@/components/application-status-badge"
import { getRecruiterApplicationsAction } from "@/lib/actions/application-actions"
import type {
  ApplicationStatus,
  JobApplication,
} from "@/lib/actions/applications"
import { getMyJobsAction } from "@/lib/actions/job-actions"
import { getPremiumStatusAction } from "@/lib/actions/users"
import { avatarClass, formatAppliedAgo } from "@/lib/application-display"
import { requireUser } from "@/lib/core/server"
import {
  getFirstName,
  getRecruiterProfileCompleteness,
  parseSkills,
  readProfile,
  safeImageUrl,
} from "@/lib/profile"

import {
  formatDate,
  formatLocation,
  formatSalary,
  getDepartment,
  getStatus,
  type Job,
} from "./_data/jobData"

export const metadata: Metadata = {
  title: "Recruiter Dashboard · Hireloop",
  description:
    "Overview of your job listings, hiring pipeline, and recent applicants on Hireloop.",
}

const FREE_JOB_LIMIT = 2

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

const IN_PIPELINE: ApplicationStatus[] = ["Review", "Shortlisted", "Interview"]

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
  icon: typeof BriefcaseBusiness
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
  icon: typeof BriefcaseBusiness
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

export default async function RecruiterDashboardPage() {
  const session = await requireUser()
  const profile = readProfile(
    session.user as unknown as Record<string, unknown>
  )
  const completeness = getRecruiterProfileCompleteness(profile)
  const focusTags = parseSkills(profile.skills)
  const profileImage = safeImageUrl(profile.image)

  const [jobsResult, applicationsResult, premiumResult] = await Promise.all([
    getMyJobsAction()
      .then((list) => list as Job[])
      .catch((error) => {
        console.error("Failed to load recruiter dashboard jobs:", error)
        return null
      }),
    getRecruiterApplicationsAction().catch((error) => {
      console.error("Failed to load recruiter dashboard applications:", error)
      return null
    }),
    getPremiumStatusAction().catch((error) => {
      console.error("Failed to read recruiter plan status:", error)
      return null
    }),
  ])

  const jobs = [...(jobsResult ?? [])].sort(
    (a, b) => timeOf(b.createdAt) - timeOf(a.createdAt)
  )
  const myJobIds = new Set(jobs.map((job) => jobId(job)).filter(Boolean))

  const applications = [...(applicationsResult ?? [])]
    .filter((application) =>
      myJobIds.size === 0 ? true : myJobIds.has(application.jobId)
    )
    .sort((a, b) => timeOf(b.appliedAt) - timeOf(a.appliedAt))

  const applicantsByJob = new Map<string, number>()
  for (const application of applications) {
    applicantsByJob.set(
      application.jobId,
      (applicantsByJob.get(application.jobId) ?? 0) + 1
    )
  }

  const activeJobs = jobs.filter((job) => getStatus(job) === "Active")
  const expiredJobs = jobs.filter((job) => getStatus(job) === "Expired")
  const isPremium = premiumResult?.premium === true

  const countOf = (statuses: ApplicationStatus[]) =>
    applications.filter((application) => statuses.includes(application.status))
      .length

  const stats = [
    {
      label: "Active jobs",
      value: activeJobs.length,
      hint: `${jobs.length.toLocaleString()} total posted`,
      icon: BriefcaseBusiness,
      accent: "rgba(124,101,255,0.55)",
    },
    {
      label: "Total applicants",
      value: applications.length,
      hint: `${countOf(["Applied"])} new to review`,
      icon: Users,
      accent: "rgba(56,189,248,0.5)",
    },
    {
      label: "In pipeline",
      value: countOf(IN_PIPELINE),
      hint: `${countOf(["Interview"])} at interview stage`,
      icon: CalendarClock,
      accent: "rgba(251,191,36,0.5)",
    },
    {
      label: "Offers made",
      value: countOf(["Offered"]),
      hint: `${expiredJobs.length} closed ${
        expiredJobs.length === 1 ? "listing" : "listings"
      }`,
      icon: CheckCircle2,
      accent: "rgba(52,211,153,0.45)",
    },
  ]

  const pipelineMax = Math.max(
    1,
    ...PIPELINE.map(({ status }) => countOf([status]))
  )

  type Activity = {
    id: string
    title: string
    meta: string
    at: number
    href: string
    tone: "applied" | "posted" | "moved"
  }

  const activity: Activity[] = [
    ...applications.flatMap<Activity>((application: JobApplication) => {
      const base = application._id ?? `${application.jobId}-${application.userId}`
      const href = `/dashboard/recruiter/applications?jobId=${application.jobId}`
      const items: Activity[] = [
        {
          id: `app-${base}`,
          title: `${application.applicantName || "A candidate"} applied to ${application.jobTitle}`,
          meta: application.companyName,
          at: timeOf(application.appliedAt),
          href,
          tone: "applied",
        },
      ]

      if (application.status !== "Applied" && application.updatedAt) {
        items.push({
          id: `moved-${base}`,
          title: `${application.applicantName || "Candidate"} moved to ${application.status}`,
          meta: application.jobTitle,
          at: timeOf(application.updatedAt),
          href,
          tone: "moved",
        })
      }

      return items
    }),
    ...jobs.flatMap<Activity>((job) => {
      const id = jobId(job)
      if (!id || !job.createdAt) return []
      return [
        {
          id: `job-${id}`,
          title: `Posted ${job.title}`,
          meta: `${job.companyName} · ${formatLocation(job)}`,
          at: timeOf(job.createdAt),
          href: `/dashboard/recruiter/edit-jobs/${id}`,
          tone: "posted",
        },
      ]
    }),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 6)

  const latestApplications = applications.slice(0, 5)
  const previewJobs = jobs.slice(0, 3)

  const feedback = [
    jobsResult === null ? "Job postings could not be loaded right now." : null,
    applicationsResult === null
      ? "Applications could not be loaded right now."
      : null,
  ].filter(Boolean)

  const quotaUsed = jobs.length
  const quotaPercent = Math.min(
    100,
    Math.round((quotaUsed / FREE_JOB_LIMIT) * 100)
  )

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
                Recruiter dashboard
              </span>

              <h1 className="mt-4 max-w-2xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                Welcome back,{" "}
                <span className="bg-gradient-to-r from-[#C3BCFF] via-[#8B7BFF] to-[#38BDF8] bg-clip-text text-transparent">
                  {getFirstName(profile.name || session.user.email)}
                </span>
                .
              </h1>

              <p className="mt-2.5 max-w-xl text-sm leading-6 text-zinc-400">
                {jobs.length > 0
                  ? `You have ${activeJobs.length.toLocaleString()} active ${
                      activeJobs.length === 1 ? "job post" : "job posts"
                    } and ${applications.length.toLocaleString()} ${
                      applications.length === 1 ? "application" : "applications"
                    } across your hiring pipeline.`
                  : "Start building your team on Hireloop. Publish an open role, review incoming candidates, and track every stage here."}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Link
                  href="/dashboard/recruiter/add-jobs"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  Post a new job
                </Link>

                <Link
                  href="/dashboard/recruiter/manage-jobs"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none"
                >
                  <BriefcaseBusiness className="size-3.5" aria-hidden="true" />
                  Manage jobs
                </Link>

                <Link
                  href="/dashboard/recruiter/profile"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none"
                >
                  <UserRound className="size-3.5" aria-hidden="true" />
                  {completeness.percent === 100
                    ? "View profile"
                    : "Complete profile"}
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
                aria-label="Recruiter profile completeness"
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7C65FF] to-[#38BDF8]"
                  style={{ width: `${completeness.percent}%` }}
                />
              </div>

              <p className="mt-2.5 text-[11px] leading-5 text-zinc-500">
                {completeness.missing.length === 0
                  ? "Your recruiter profile is complete. Candidates see your company details."
                  : `${completeness.missing
                      .slice(0, 2)
                      .join(
                        " and "
                      )} still missing. Complete profiles earn higher applicant trust.`}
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
              aria-label="Hiring pipeline"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <PanelHeader
                icon={BriefcaseBusiness}
                title="Hiring pipeline"
                hint={`${applications.length} total ${
                  applications.length === 1 ? "application" : "applications"
                }`}
                href="/dashboard/recruiter/applications"
                linkLabel="Review all"
              />

              {applications.length === 0 ? (
                <div className="p-8 text-center">
                  <span className="mx-auto flex size-11 items-center justify-center rounded-2xl border border-[#7C65FF]/25 bg-[#7C65FF]/10 text-[#C3BCFF]">
                    <CircleDashed className="size-5" aria-hidden="true" />
                  </span>

                  <h3 className="mt-3 text-sm font-semibold text-white">
                    No applications yet
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-zinc-500">
                    As candidates apply to your job posts, every stage from
                    review to offer appears here.
                  </p>

                  <Link
                    href={
                      jobs.length > 0
                        ? "/dashboard/recruiter/manage-jobs"
                        : "/dashboard/recruiter/add-jobs"
                    }
                    className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF]"
                  >
                    {jobs.length > 0 ? "Manage job posts" : "Post a job"}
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

            {/* Recent applicants ---------------------------------------- */}
            <section
              aria-label="Recent applicants"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <PanelHeader
                icon={FileText}
                title="Recent applicants"
                hint="Newest candidates across your listings"
                href="/dashboard/recruiter/applications"
                linkLabel="All applications"
              />

              {latestApplications.length === 0 ? (
                <p className="px-5 py-8 text-center text-xs text-zinc-500">
                  No applications yet. Candidates who apply to your listings
                  will appear here.
                </p>
              ) : (
                <ul className="divide-y divide-white/[0.06]">
                  {latestApplications.map((application) => (
                    <li
                      key={
                        application._id ??
                        `${application.jobId}-${application.userId}`
                      }
                    >
                      <Link
                        href={`/dashboard/recruiter/applications?jobId=${application.jobId}`}
                        className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.02] focus-visible:bg-white/[0.03] focus-visible:outline-none sm:px-5"
                      >
                        <span
                          aria-hidden="true"
                          className={`flex size-9 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold ${avatarClass(
                            application.applicantName ||
                              application.applicantEmail
                          )}`}
                        >
                          {(
                            application.applicantName ||
                            application.applicantEmail
                          )
                            .charAt(0)
                            .toUpperCase() || "C"}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-white">
                            {application.applicantName || "Unnamed candidate"}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-zinc-500">
                            <span className="truncate">
                              {application.jobTitle}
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
              aria-label="Your recruiter profile"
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

                  <span className="rounded-full border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 text-[10px] font-medium text-sky-300">
                    Recruiter
                  </span>
                </div>

                <h2 className="mt-3 truncate text-sm font-semibold text-white">
                  {profile.name || "Your name"}
                </h2>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-5 text-zinc-400">
                  {profile.headline ||
                    "Add your role and company details so applicants know who is hiring."}
                </p>

                <div className="mt-2.5 space-y-1 text-[11px] text-zinc-500">
                  {profile.companyName ? (
                    <p className="flex items-center gap-1.5 truncate text-zinc-300">
                      <Building2 className="size-3 shrink-0" aria-hidden="true" />
                      {profile.companyName}
                    </p>
                  ) : null}
                  <p className="flex items-center gap-1.5 truncate">
                    <MapPin className="size-3 shrink-0" aria-hidden="true" />
                    {profile.location || "Location not set"}
                  </p>
                  <p className="truncate">{session.user.email}</p>
                </div>

                {focusTags.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {focusTags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                    {focusTags.length > 4 ? (
                      <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-500">
                        +{focusTags.length - 4}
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
                  href="/dashboard/recruiter/profile"
                  className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none"
                >
                  <UserRound className="size-3.5" aria-hidden="true" />
                  Edit profile
                </Link>
              </div>
            </section>

            {/* Plan & job quota ---------------------------------------- */}
            <section
              aria-label="Posting plan"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <PanelHeader
                icon={Crown}
                title={isPremium ? "Recruiter Pro" : "Posting quota"}
                hint={
                  isPremium
                    ? "Unlimited job postings active"
                    : `${quotaUsed} of ${FREE_JOB_LIMIT} free posts used`
                }
              />

              <div className="p-4">
                {isPremium ? (
                  <p className="text-[11px] leading-5 text-zinc-400">
                    Your account has unlimited active job listings and full
                    candidate pipeline management.
                  </p>
                ) : (
                  <>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${
                          quotaUsed >= FREE_JOB_LIMIT
                            ? "bg-amber-400"
                            : "bg-gradient-to-r from-[#7C65FF] to-[#38BDF8]"
                        }`}
                        style={{ width: `${quotaPercent}%` }}
                      />
                    </div>
                    <p className="mt-2.5 text-[11px] leading-5 text-zinc-500">
                      {quotaUsed >= FREE_JOB_LIMIT
                        ? "You reached the free job limit. Upgrade to post unlimited roles."
                        : `You can post ${
                            FREE_JOB_LIMIT - quotaUsed
                          } more job on the Free plan.`}
                    </p>
                    <Link
                      href="/payment"
                      className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#7C65FF] text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF]"
                    >
                      Upgrade to Recruiter Pro
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </>
                )}
              </div>
            </section>

            {/* Activity ------------------------------------------------- */}
            <section
              aria-label="Recent activity"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <PanelHeader
                icon={CheckCircle2}
                title="Recent activity"
                hint="Latest hiring updates"
              />

              {activity.length === 0 ? (
                <p className="px-4 py-6 text-center text-[11px] leading-5 text-zinc-500">
                  Your activity feed fills up as you post jobs and review
                  candidates.
                </p>
              ) : (
                <ol className="p-4">
                  {activity.map((item, index) => {
                    const tone =
                      item.tone === "posted"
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
                          {item.tone === "posted" ? (
                            <BriefcaseBusiness className="size-3" />
                          ) : item.tone === "moved" ? (
                            <Sparkles className="size-3" />
                          ) : (
                            <Users className="size-3" />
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

        {/* Job postings grid ---------------------------------------------- */}
        <section className="mt-6" aria-label="Your job postings">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                Your job postings
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Recent listings you published and their applicant activity.
              </p>
            </div>

            <Link
              href="/dashboard/recruiter/manage-jobs"
              className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-white"
            >
              Manage all jobs
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          </div>

          {previewJobs.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {previewJobs.map((job) => {
                const id = jobId(job)
                const status = getStatus(job)
                const salary = formatSalary(job)
                const applicantCount = applicantsByJob.get(id) ?? 0

                return (
                  <article
                    key={id}
                    className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4 transition-colors hover:border-white/15"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="text-[11px] font-medium text-[#C3BCFF]">
                            {getDepartment(job)}
                          </span>
                          <h3 className="mt-1 truncate text-sm font-semibold text-white">
                            {job.title}
                          </h3>
                          <p className="mt-0.5 truncate text-xs text-zinc-400">
                            {job.companyName}
                          </p>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                            status === "Active"
                              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                              : "border-white/10 bg-white/5 text-zinc-400"
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              status === "Active"
                                ? "bg-emerald-400"
                                : "bg-zinc-500"
                            }`}
                          />
                          {status}
                        </span>
                      </div>

                      <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-zinc-500">
                        <span className="inline-flex items-center gap-1">
                          {job.isRemote ? (
                            <Globe className="size-3" aria-hidden="true" />
                          ) : (
                            <MapPin className="size-3" aria-hidden="true" />
                          )}
                          {formatLocation(job)}
                        </span>
                        <span>·</span>
                        <span className="text-zinc-300">
                          {salary.range} / {salary.unit}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-500">
                        <span>
                          <strong className="font-medium text-zinc-200">
                            {applicantCount}
                          </strong>{" "}
                          {applicantCount === 1 ? "applicant" : "applicants"}
                        </span>
                        <span>Due {formatDate(job.deadline)}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-white/[0.06] pt-3">
                      <Link
                        href={`/dashboard/recruiter/edit-jobs/${id}`}
                        className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
                      >
                        <Pencil className="size-3" aria-hidden="true" />
                        Update job
                      </Link>
                      <Link
                        href={`/dashboard/recruiter/applications?jobId=${id}`}
                        className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#7C65FF]/15 text-[11px] font-medium text-[#C3BCFF] transition-colors hover:bg-[#7C65FF]/25 hover:text-white"
                      >
                        <Users className="size-3" aria-hidden="true" />
                        Applicants
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-8 text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-zinc-500">
                <BriefcaseBusiness className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-white">
                {jobsResult === null
                  ? "Jobs are unavailable right now"
                  : "No job postings yet"}
              </h3>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-zinc-500">
                {jobsResult === null
                  ? "Try again in a moment, or open Manage Jobs directly."
                  : "Create your first job post so candidates on Hireloop can discover and apply to your team."}
              </p>
              <Link
                href="/dashboard/recruiter/add-jobs"
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF]"
              >
                Post a job
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
