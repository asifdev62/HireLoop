"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  BriefcaseBusiness,
  FileText,
  LayoutDashboard,
  Sparkles,
  Users,
} from "lucide-react"

import { TablePagination } from "@/components/table-pagination"
import { toast } from "@/components/ui/toast"
import {
  getRecruiterApplicationsAction,
  updateApplicationStatusAction,
} from "@/lib/actions/application-actions"
import type {
  ApplicationStatus,
  JobApplication,
} from "@/lib/actions/applications"
import { getMyJobsAction } from "@/lib/actions/job-actions"
import { authClient } from "@/lib/auth-client"

import type { Job } from "../../_data/jobData"
import {
  applicationKey,
  type RecruiterApplication,
} from "../_data/applications"
import { ApplicationsStats } from "./applications-stats"
import { ApplicationsTable } from "./applications-table"
import { ApplicationsToolbar } from "./applications-toolbar"
import { MobileApplicationCard } from "./mobile-application-card"

const PAGE_SIZE = 8
const APPLICATIONS_URL = "/dashboard/recruiter/applications"

export function ApplicationsView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, isPending } = authClient.useSession()
  const recruiterId = session?.user?.id

  const jobFilter = searchParams.get("jobId") ?? "all"

  const [jobs, setJobs] = useState<Job[]>([])
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [statusById, setStatusById] = useState<
    Record<string, ApplicationStatus>
  >({})
  const [savingId, setSavingId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    if (isPending) return
    if (!recruiterId) return

    let active = true

    async function loadApplications() {
      setLoading(true)
      setError(null)

      try {
        const myJobs = (await getMyJobsAction()) as Job[]

        const jobIds = myJobs
          .map((job) => job._id || job.id)
          .filter((id): id is string => Boolean(id))

        const data = await getRecruiterApplicationsAction(jobIds)
        const myJobIds = new Set(jobIds)

        if (active) {
          setJobs(myJobs)
          setApplications(
            data.filter((application) => myJobIds.has(application.jobId))
          )
        }
      } catch (loadError) {
        console.error("Failed to load applications:", loadError)

        if (active) {
          setApplications([])
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load applications."
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadApplications()

    return () => {
      active = false
    }
  }, [isPending, recruiterId, reloadToken])

  const rows = useMemo<RecruiterApplication[]>(() => {
    const term = search.trim().toLowerCase()

    return applications
      .map((application) => ({
        ...application,
        status: statusById[applicationKey(application)] ?? application.status,
      }))
      .filter(
        (application) => jobFilter === "all" || application.jobId === jobFilter
      )
      .filter((application) => {
        if (!term) return true

        return (
          application.applicantName.toLowerCase().includes(term) ||
          application.applicantEmail.toLowerCase().includes(term) ||
          application.jobTitle.toLowerCase().includes(term)
        )
      })
      .sort(
        (a, b) =>
          new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime()
      )
  }, [applications, statusById, jobFilter, search])

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const visibleRows = rows.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  const isLoading = isPending || (loading && Boolean(recruiterId))
  const hasFilters = jobFilter !== "all" || search.trim().length > 0

  function handleJobFilterChange(value: string) {
    const params = new URLSearchParams(searchParams.toString())

    if (value === "all") {
      params.delete("jobId")
    } else {
      params.set("jobId", value)
    }

    const query = params.toString()

    router.replace(query ? `${APPLICATIONS_URL}?${query}` : APPLICATIONS_URL, {
      scroll: false,
    })
    setPage(1)
  }

  function handleSearchChange(value: string) {
    setSearch(value)
    setPage(1)
  }

  async function handleStatusChange(
    application: RecruiterApplication,
    status: ApplicationStatus
  ) {
    const key = applicationKey(application)
    const previousStatus = statusById[key] ?? application.status

    if (previousStatus === status) return

    if (!application._id) {
      toast.add({
        title: "Could not update status",
        description: "This application has no id, so it cannot be saved.",
        type: "error",
      })
      return
    }

    setStatusById((previous) => ({ ...previous, [key]: status }))
    setSavingId(key)

    try {
      await updateApplicationStatusAction(application._id, status)

      toast.add({
        title: "Status updated",
        description: `${application.applicantName} is now "${status}".`,
        type: "success",
      })
    } catch (updateError) {
      console.error("Failed to update application status:", updateError)

      setStatusById((previous) => ({ ...previous, [key]: previousStatus }))

      toast.add({
        title: "Could not update status",
        description:
          updateError instanceof Error
            ? updateError.message
            : "Please try again.",
        type: "error",
      })
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pt-6">
        {/* Hero / Banner matching Manage Jobs */}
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
                Applications
              </span>

              <h1 className="mt-4 max-w-2xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                Review incoming{" "}
                <span className="bg-gradient-to-r from-[#C3BCFF] via-[#8B7BFF] to-[#38BDF8] bg-clip-text text-transparent">
                  job applicants
                </span>
                .
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">
                Review every candidate who applied to your job posts, filter by
                open role, and move applicants through your hiring pipeline.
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
                href="/dashboard/recruiter/manage-jobs"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none"
              >
                <BriefcaseBusiness className="size-3.5" aria-hidden="true" />
                Manage jobs
              </Link>
            </div>
          </div>
        </section>

        {/* Stats */}
        <div className="mt-4">
          <ApplicationsStats applications={rows} />
        </div>

        {/* Toolbar */}
        <div className="mt-5">
          <ApplicationsToolbar
            jobs={jobs}
            jobFilter={jobFilter}
            search={search}
            onJobFilterChange={handleJobFilterChange}
            onSearchChange={handleSearchChange}
          />
        </div>

        {/* Applications list */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]">
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="mx-auto size-7 animate-spin rounded-full border-2 border-[#7C65FF] border-t-transparent" />
              <p className="mt-3 text-sm text-zinc-400">
                Loading applications...
              </p>
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <FileText
                className="mx-auto size-8 text-zinc-600"
                aria-hidden="true"
              />

              <h2 className="mt-3 text-sm font-semibold text-white">
                Could not load applications
              </h2>

              <p className="mt-1 text-xs text-zinc-500">{error}</p>

              <button
                type="button"
                onClick={() => setReloadToken((token) => token + 1)}
                className="mt-4 inline-flex h-9 items-center rounded-xl border border-white/10 bg-white/[0.03] px-4 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
              >
                Try again
              </button>
            </div>
          ) : visibleRows.length === 0 ? (
            <div className="p-10 text-center">
              <Users
                className="mx-auto size-8 text-zinc-600"
                aria-hidden="true"
              />

              <h2 className="mt-3 text-sm font-semibold text-white">
                {hasFilters
                  ? "No matching applications"
                  : "No applications yet"}
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                {hasFilters
                  ? "Try a different job or search term."
                  : "Applications will appear here as candidates apply to your jobs."}
              </p>
            </div>
          ) : (
            <>
              <ApplicationsTable
                applications={visibleRows}
                savingId={savingId}
                onStatusChange={handleStatusChange}
              />

              <ul className="divide-y divide-white/[0.06] lg:hidden">
                {visibleRows.map((application) => (
                  <MobileApplicationCard
                    key={applicationKey(application)}
                    application={application}
                    savingId={savingId}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </ul>

              <TablePagination
                page={currentPage}
                pageSize={PAGE_SIZE}
                total={rows.length}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
