"use client"

import { useEffect } from "react"
import {
  Building2,
  CalendarClock,
  Globe,
  Mail,
  MapPin,
  UserRound,
  Users,
  X,
} from "lucide-react"

import type { AdminJob, ModerationStatus } from "@/lib/admin-types"
import {
  formatDate,
  formatDateTime,
  formatLocation,
  formatSalary,
} from "@/lib/admin-format"
import { avatarClass } from "@/lib/application-display"

import { ModerationBadge } from "../../_components/admin-ui"
import { JobReviewActions } from "./job-review-actions"

export function JobReviewModal({
  job,
  busy,
  onDecision,
  onClose,
}: {
  job: AdminJob
  busy: boolean
  onDecision: (job: AdminJob, status: ModerationStatus) => void
  onClose: () => void
}) {
  const salary = formatSalary(job)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-job-title"
        onClick={(event) => event.stopPropagation()}
        className="dark-scrollbar max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0F0F13] shadow-2xl shadow-black/70"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] p-5 sm:p-6">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl border text-sm font-semibold ${avatarClass(
                job.companyName
              )}`}
            >
              {job.companyName.charAt(0).toUpperCase() || "J"}
            </span>

            <div className="min-w-0">
              <h2
                id="admin-job-title"
                className="truncate text-lg font-semibold text-white"
              >
                {job.title}
              </h2>
              <p className="mt-0.5 truncate text-xs text-[#C3BCFF]">
                {job.companyName} · {job.department}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ModerationBadge status={job.approvalStatus} />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close job details"
              className="inline-flex size-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/5 hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <div className="grid gap-4 rounded-2xl border border-white/[0.06] bg-[#111118] p-4 sm:grid-cols-2">
            <div>
              <p className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Company
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-200">
                <Building2
                  className="size-4 shrink-0 text-zinc-500"
                  aria-hidden="true"
                />
                {job.companyName}
              </p>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Recruiter
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-200">
                <UserRound
                  className="size-4 shrink-0 text-zinc-500"
                  aria-hidden="true"
                />
                {job.recruiterName || "Platform listing"}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-500">
                <Mail
                  className="size-3 shrink-0 text-zinc-600"
                  aria-hidden="true"
                />
                {job.recruiterEmail || "No recruiter account"}
              </p>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Location
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-200">
                {job.isRemote ? (
                  <Globe
                    className="size-4 shrink-0 text-zinc-500"
                    aria-hidden="true"
                  />
                ) : (
                  <MapPin
                    className="size-4 shrink-0 text-zinc-500"
                    aria-hidden="true"
                  />
                )}
                {formatLocation(job)}
              </p>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Job type
              </p>
              <p className="mt-1 text-sm text-zinc-200">{job.jobType}</p>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Compensation
              </p>
              <p className="mt-1 text-sm whitespace-nowrap text-zinc-200">
                {salary.range}{" "}
                <span className="text-zinc-500">/ {salary.unit}</span>
              </p>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Applicants
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-200">
                <Users
                  className="size-4 shrink-0 text-zinc-500"
                  aria-hidden="true"
                />
                {job.applicants.toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Deadline
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-200">
                <CalendarClock
                  className="size-4 shrink-0 text-zinc-500"
                  aria-hidden="true"
                />
                {formatDate(job.deadline)}
              </p>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Posted
              </p>
              <p className="mt-1 text-sm text-zinc-200">
                {job.postedAgo || formatDateTime(job.createdAt)}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.1em] text-zinc-400 uppercase">
              Key responsibilities
            </h3>
            <p className="mt-2 text-sm leading-6 whitespace-pre-line text-zinc-300">
              {job.responsibilities || "No responsibilities added yet."}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.1em] text-zinc-400 uppercase">
              Qualifications &amp; requirements
            </h3>
            <p className="mt-2 text-sm leading-6 whitespace-pre-line text-zinc-300">
              {job.qualifications || "No qualifications added yet."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] p-5 sm:p-6">
          <JobReviewActions
            job={job}
            busy={busy}
            onDecision={onDecision}
          />

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-4 text-xs font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
