"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react"

import { JOB_TYPES } from "@/app/dashboard/recruiter/_data/jobData"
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
import type { AdminJob, ModerationStatus } from "@/lib/admin-types"
import { MODERATION_LABEL, MODERATION_OPTIONS } from "@/lib/admin-types"

import {
  AdminHero,
  EmptyPanel,
  ErrorPanel,
  LoadingPanel,
  StatCard,
} from "../../_components/admin-ui"
import { JobReviewCard } from "./job-review-card"
import { JobReviewModal } from "./job-review-modal"
import { JobReviewTable } from "./job-review-table"

const PAGE_SIZE = 8
const selectContentClass = "border-white/10 bg-[#16161D] text-white"

type StatusFilter = ModerationStatus | "all"

export function AdminJobsView() {
  const [jobs, setJobs] = useState<AdminJob[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [page, setPage] = useState(1)

  const [busyJobId, setBusyJobId] = useState<string | null>(null)
  const [selectedJob, setSelectedJob] = useState<AdminJob | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    async function run() {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch("/api/admin/jobs", { cache: "no-store" })
        const payload: unknown = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            payload &&
              typeof payload === "object" &&
              typeof (payload as { message?: unknown }).message === "string"
              ? (payload as { message: string }).message
              : "Could not load jobs"
          )
        }

        const list =
          payload &&
          typeof payload === "object" &&
          Array.isArray((payload as { jobs?: unknown }).jobs)
            ? ((payload as { jobs: AdminJob[] }).jobs ?? [])
            : []

        if (active) setJobs(list)
      } catch (loadError) {
        if (!active) return

        console.error("Failed to load admin jobs:", loadError)
        setError(
          loadError instanceof Error ? loadError.message : "Could not load jobs"
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void run()

    return () => {
      active = false
    }
  }, [refreshKey])

  const stats = useMemo(() => {
    const approved = jobs.filter(
      (job) => job.approvalStatus === "approved"
    ).length
    const pending = jobs.filter(
      (job) => job.approvalStatus === "pending"
    ).length
    const rejected = jobs.filter(
      (job) => job.approvalStatus === "rejected"
    ).length

    return [
      {
        label: "Total jobs",
        value: jobs.length,
        hint: "every listing on the platform",
        icon: BriefcaseBusiness,
        accent: "rgba(124,101,255,0.55)",
      },
      {
        label: "Approved",
        value: approved,
        hint: "visible and trusted",
        icon: CheckCircle2,
        accent: "rgba(52,211,153,0.45)",
      },
      {
        label: "Pending",
        value: pending,
        hint: "waiting for review",
        icon: Clock,
        accent: "rgba(251,191,36,0.5)",
      },
      {
        label: "Rejected",
        value: rejected,
        hint: "did not pass review",
        icon: XCircle,
        accent: "rgba(251,113,133,0.45)",
      },
    ]
  }, [jobs])

  const filteredJobs = useMemo(() => {
    const term = search.trim().toLowerCase()

    return jobs.filter((job) => {
      if (statusFilter !== "all" && job.approvalStatus !== statusFilter) {
        return false
      }

      if (typeFilter !== "all" && job.jobType !== typeFilter) {
        return false
      }

      if (!term) return true

      return [
        job.title,
        job.companyName,
        job.location,
        job.category,
        job.department,
        job.recruiterName ?? "",
        job.recruiterEmail ?? "",
      ].some((value) => value.toLowerCase().includes(term))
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

  async function handleDecision(job: AdminJob, status: ModerationStatus) {
    if (busyJobId) return

    setBusyJobId(job.id)

    try {
      const response = await fetch(`/api/admin/jobs/${job.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalStatus: status }),
      })
      const payload: unknown = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          payload &&
            typeof payload === "object" &&
            typeof (payload as { message?: unknown }).message === "string"
            ? (payload as { message: string }).message
            : "Could not update the job"
        )
      }

      setJobs((previous) =>
        previous.map((item) =>
          item.id === job.id ? { ...item, approvalStatus: status } : item
        )
      )
      setSelectedJob((previous) =>
        previous && previous.id === job.id
          ? { ...previous, approvalStatus: status }
          : previous
      )

      toast.add({
        title: `Job ${MODERATION_LABEL[status].toLowerCase()}`,
        description: `${job.title} is now ${MODERATION_LABEL[status].toLowerCase()}.`,
        type: status === "rejected" ? "warning" : "success",
      })
    } catch (updateError) {
      console.error("Failed to moderate the job:", updateError)

      toast.add({
        title: "Update failed",
        description:
          updateError instanceof Error
            ? updateError.message
            : "Could not update the job.",
        type: "error",
      })
    } finally {
      setBusyJobId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pt-6">
        <AdminHero
          badge="Job moderation"
          title={
            <>
              Review every job{" "}
              <span className="bg-gradient-to-r from-[#C3BCFF] via-[#8B7BFF] to-[#38BDF8] bg-clip-text text-transparent">
                before it goes live
              </span>
              .
            </>
          }
          description="Approve trustworthy listings, reject spam or incomplete posts, and move anything that needs a second look back to pending."
        >
          <Link
            href="/dashboard/admin"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            <LayoutDashboard className="size-3.5" aria-hidden="true" />
            Dashboard
          </Link>

          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Refresh
          </button>
        </AdminHero>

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
              placeholder="Search jobs, companies, recruiters..."
              aria-label="Search job listings"
              className="h-10 border-white/10 bg-[#111118] pl-9 text-sm text-white placeholder:text-zinc-500 focus-visible:border-[#7C65FF]/60 focus-visible:ring-[#7C65FF]/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-36">
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter((value ?? "all") as StatusFilter)
                  setPage(1)
                }}
              >
                <SelectTrigger
                  className="h-10 w-full border-white/10 bg-[#111118] text-xs text-white"
                  aria-label="Filter by moderation status"
                >
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent className={selectContentClass}>
                  {MODERATION_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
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

        {/* Jobs list */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]">
          {loading ? (
            <LoadingPanel label="Loading every job post..." />
          ) : error ? (
            <ErrorPanel
              title="Could not load jobs"
              message={error}
              onRetry={() => setRefreshKey((key) => key + 1)}
            />
          ) : visibleJobs.length === 0 ? (
            <EmptyPanel
              icon={ShieldCheck}
              title={hasFilters ? "No matching jobs" : "No jobs to review"}
              message={
                hasFilters
                  ? "Try clearing your search or changing the filters."
                  : "New job submissions will appear here for moderation."
              }
            >
              {hasFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("")
                    setStatusFilter("all")
                    setTypeFilter("all")
                    setPage(1)
                  }}
                  className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:text-white"
                >
                  Reset filters
                </button>
              ) : null}
            </EmptyPanel>
          ) : (
            <>
              <JobReviewTable
                jobs={visibleJobs}
                busyJobId={busyJobId}
                onDecision={handleDecision}
                onView={setSelectedJob}
              />

              <ul className="divide-y divide-white/[0.06] xl:hidden">
                {visibleJobs.map((job) => (
                  <JobReviewCard
                    key={job.id}
                    job={job}
                    busy={busyJobId === job.id}
                    onDecision={handleDecision}
                    onView={setSelectedJob}
                  />
                ))}
              </ul>

              <TablePagination
                page={currentPage}
                pageSize={PAGE_SIZE}
                total={filteredJobs.length}
                itemLabel="job"
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </div>

      {selectedJob ? (
        <JobReviewModal
          job={selectedJob}
          busy={busyJobId === selectedJob.id}
          onDecision={handleDecision}
          onClose={() => setSelectedJob(null)}
        />
      ) : null}
    </div>
  )
}
