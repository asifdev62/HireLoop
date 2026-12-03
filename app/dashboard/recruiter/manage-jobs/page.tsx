"use client"

/**
 * Manage Jobs page.
 * Styled to match the Seeker Dashboard design system with:
 *   - Hero banner + summary stat cards
 *   - Search, status filter, and job-type filter
 *   - In-place Update Job modal + Delete confirmation modal
 *   - Paginated desktop table & mobile card list
 */

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  Plus,
  Search,
  Sparkles,
  Users,
} from "lucide-react"

import { TablePagination } from "@/components/table-pagination"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { getRecruiterApplicationsAction } from "@/lib/actions/application-actions"
import { deleteJobAction, getMyJobsAction } from "@/lib/actions/job-actions"
import { authClient } from "@/lib/auth-client"

import { getStatus, JOB_TYPES, type Job } from "../_data/jobData"
import { DeleteJobModal } from "./_components/delete-job-modal"
import { EditJobModal } from "./_components/edit-job-modal"
import { JobDetailsModal } from "./_components/job-details-modal"
import { JobTable } from "./_components/job-table"
import { MobileJobCard } from "./_components/mobile-job-card"

const PAGE_SIZE = 8
const selectContentClass = "border-white/10 bg-[#16161D] text-white"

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

export default function ManageJobsPage() {
  const { data: session, isPending } = authClient.useSession()
  const recruiterId = session?.user?.id

  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [reloadToken, setReloadToken] = useState(0)

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "Active" | "Expired">(
    "all"
  )
  const [typeFilter, setTypeFilter] = useState("all")
  const [page, setPage] = useState(1)

  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [deletingJob, setDeletingJob] = useState<Job | null>(null)

  useEffect(() => {
    if (isPending) return
    if (!recruiterId) return

    let active = true

    async function loadJobs() {
      setLoading(true)
      setError(false)

      try {
        const myJobs = (await getMyJobsAction()) as Job[]

        const jobIds = myJobs
          .map((job) => job._id || job.id)
          .filter((id): id is string => Boolean(id))

        const applications = await getRecruiterApplicationsAction(jobIds).catch(
          () => []
        )

        const applicantsByJob = new Map<string, number>()

        for (const application of applications) {
          applicantsByJob.set(
            application.jobId,
            (applicantsByJob.get(application.jobId) ?? 0) + 1
          )
        }

        if (active) {
          setJobs(
            myJobs.map((job) => {
              const id = job._id || job.id
              return {
                ...job,
                applicants: id ? (applicantsByJob.get(id) ?? 0) : 0,
              }
            })
          )
        }
      } catch (loadError) {
        console.error("Failed to fetch jobs:", loadError)
        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadJobs()

    return () => {
      active = false
    }
  }, [isPending, recruiterId, reloadToken])

  const isLoading = isPending || (loading && Boolean(recruiterId))

  const stats = useMemo(() => {
    const activeCount = jobs.filter((job) => getStatus(job) === "Active").length
    const expiredCount = jobs.length - activeCount
    const totalApplicants = jobs.reduce(
      (sum, job) => sum + (job.applicants ?? 0),
      0
    )

    return [
      {
        label: "Total listings",
        value: jobs.length,
        hint: "published job posts",
        icon: BriefcaseBusiness,
        accent: "rgba(124,101,255,0.55)",
      },
      {
        label: "Active jobs",
        value: activeCount,
        hint: "currently accepting candidates",
        icon: CheckCircle2,
        accent: "rgba(52,211,153,0.45)",
      },
      {
        label: "Expired",
        value: expiredCount,
        hint: "past application deadline",
        icon: Clock,
        accent: "rgba(251,191,36,0.5)",
      },
      {
        label: "Applicants",
        value: totalApplicants,
        hint: "across all job posts",
        icon: Users,
        accent: "rgba(56,189,248,0.5)",
      },
    ]
  }, [jobs])

  const filteredJobs = useMemo(() => {
    const term = search.trim().toLowerCase()

    return jobs.filter((job) => {
      if (statusFilter !== "all" && getStatus(job) !== statusFilter) {
        return false
      }
      if (typeFilter !== "all" && job.jobType !== typeFilter) {
        return false
      }
      if (!term) return true

      return (
        job.title.toLowerCase().includes(term) ||
        job.companyName.toLowerCase().includes(term) ||
        job.location.toLowerCase().includes(term) ||
        job.category.toLowerCase().includes(term)
      )
    })
  }, [jobs, search, statusFilter, typeFilter])

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visibleJobs = filteredJobs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )
  const hasFilters =
    search.trim().length > 0 || statusFilter !== "all" || typeFilter !== "all"

  function handleJobSaved(updatedJob: Job) {
    const updatedId = updatedJob._id || updatedJob.id
    setJobs((previous) =>
      previous.map((job) =>
        (job._id || job.id) === updatedId
          ? { ...updatedJob, applicants: job.applicants }
          : job
      )
    )
  }

  async function handleDelete(id: string): Promise<boolean> {
    try {
      const data = await deleteJobAction(id)

      if (data?.deletedCount === 0) {
        toast.add({
          title: "Job Not Found!",
          description: "This job could not be found.",
          type: "error",
        })
        return false
      }

      setJobs((previousJobs) =>
        previousJobs.filter((job) => (job._id || job.id) !== id)
      )

      toast.add({
        title: "Job Deleted",
        description: "The job has been permanently deleted.",
        type: "success",
      })
      return true
    } catch (deleteError) {
      console.error("Delete error:", deleteError)
      toast.add({
        title: "Delete Failed!",
        description:
          deleteError instanceof Error
            ? deleteError.message
            : "This job could not be deleted.",
        type: "error",
      })
      return false
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pt-6">
        {/* Hero */}
        <section className="relative isolate overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0C0C11] px-5 py-7 sm:px-8 sm:py-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,101,255,0.28),transparent_55%),radial-gradient(ellipse_at_80%_120%,rgba(56,189,248,0.18),transparent_60%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)] [background-size:36px_36px] opacity-[0.12]"
          />

          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C65FF]/30 bg-[#7C65FF]/10 px-3 py-1 text-[11px] font-medium text-[#C3BCFF]">
                <Sparkles className="size-3" aria-hidden="true" />
                Manage jobs
              </span>

              <h1 className="mt-4 max-w-2xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                Keep your{" "}
                <span className="bg-gradient-to-r from-[#C3BCFF] via-[#8B7BFF] to-[#38BDF8] bg-clip-text text-transparent">
                  job listings
                </span>{" "}
                up to date.
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">
                Review live postings, update role details or deadlines in place,
                and remove listings you no longer need.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/dashboard/recruiter"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
              >
                <LayoutDashboard className="size-3.5" aria-hidden="true" />
                Dashboard
              </Link>

              <Link
                href="/dashboard/recruiter/add-jobs"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                New job post
              </Link>
            </div>
          </div>
        </section>

        {/* Stats */}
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

        {/* Toolbar */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search jobs, companies, locations..."
              aria-label="Search job listings"
              className="h-10 border-white/10 bg-[#111118] pl-9 text-sm text-white placeholder:text-zinc-500 focus-visible:border-[#7C65FF]/60 focus-visible:ring-[#7C65FF]/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-36">
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(
                    (value as "all" | "Active" | "Expired") ?? "all"
                  )
                  setPage(1)
                }}
              >
                <SelectTrigger
                  className="h-10 w-full border-white/10 bg-[#111118] text-xs text-white"
                  aria-label="Filter by status"
                >
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent className={selectContentClass}>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-40">
              <Select
                value={typeFilter}
                onValueChange={(value) => {
                  setTypeFilter(value ?? "all")
                  setPage(1)
                }}
              >
                <SelectTrigger
                  className="h-10 w-full border-white/10 bg-[#111118] text-xs text-white"
                  aria-label="Filter by job type"
                >
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent className={selectContentClass}>
                  <SelectItem value="all">All types</SelectItem>
                  {JOB_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Job postings list */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]">
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="mx-auto size-7 animate-spin rounded-full border-2 border-[#7C65FF] border-t-transparent" />
              <p className="mt-3 text-sm text-zinc-400">Loading jobs...</p>
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <BriefcaseBusiness className="mx-auto size-8 text-zinc-600" />
              <h2 className="mt-3 text-sm font-semibold text-white">
                Failed to load jobs
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Please check your connection and try again.
              </p>
              <button
                type="button"
                onClick={() => setReloadToken((token) => token + 1)}
                className="mt-4 inline-flex h-9 items-center rounded-xl border border-white/10 bg-white/[0.03] px-4 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:text-white"
              >
                Try again
              </button>
            </div>
          ) : visibleJobs.length === 0 ? (
            <div className="p-10 text-center">
              <BriefcaseBusiness className="mx-auto size-8 text-zinc-600" />
              <h2 className="mt-3 text-sm font-semibold text-white">
                {hasFilters ? "No matching jobs" : "No jobs found"}
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                {hasFilters
                  ? "Try clearing your search or changing filters."
                  : "Create your first job post to start hiring."}
              </p>

              {hasFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("")
                    setStatusFilter("all")
                    setTypeFilter("all")
                    setPage(1)
                  }}
                  className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:text-white"
                >
                  Reset filters
                </button>
              ) : (
                <Link
                  href="/dashboard/recruiter/add-jobs"
                  className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition hover:bg-[#6C5CFF]"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  New job post
                </Link>
              )}
            </div>
          ) : (
            <>
              {/* Table — xl and up */}
              <JobTable
                jobs={visibleJobs}
                onView={setSelectedJob}
                onEdit={setEditingJob}
                onRequestDelete={setDeletingJob}
              />

              {/* Cards — below xl */}
              <ul className="divide-y divide-white/[0.06] xl:hidden">
                {visibleJobs.map((job) => (
                  <MobileJobCard
                    key={job._id || job.id}
                    job={job}
                    onView={setSelectedJob}
                    onEdit={setEditingJob}
                    onRequestDelete={setDeletingJob}
                  />
                ))}
              </ul>

              <TablePagination
                page={currentPage}
                pageSize={PAGE_SIZE}
                total={filteredJobs.length}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </div>

      {/* Details popup */}
      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onEdit={(job) => setEditingJob(job)}
          onRequestDelete={(job) => setDeletingJob(job)}
        />
      )}

      {/* Edit modal */}
      {editingJob && (
        <EditJobModal
          job={editingJob}
          onClose={() => setEditingJob(null)}
          onSaved={handleJobSaved}
        />
      )}

      {/* Delete confirmation modal */}
      {deletingJob && (
        <DeleteJobModal
          job={deletingJob}
          onClose={() => setDeletingJob(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}
