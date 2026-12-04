"use client"

import type { AdminJob, ModerationStatus } from "@/lib/admin-types"
import { formatDate, formatLocation, formatSalary } from "@/lib/admin-format"
import { avatarClass } from "@/lib/application-display"

import { ModerationBadge } from "../../_components/admin-ui"
import { JobReviewActions } from "./job-review-actions"

export function JobReviewCard({
  job,
  busy,
  onDecision,
  onView,
}: {
  job: AdminJob
  busy: boolean
  onDecision: (job: AdminJob, status: ModerationStatus) => void
  onView: (job: AdminJob) => void
}) {
  const salary = formatSalary(job)

  return (
    <li className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className={`flex size-9 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold ${avatarClass(
              job.companyName
            )}`}
          >
            {job.companyName.charAt(0).toUpperCase() || "J"}
          </span>

          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onView(job)}
              className="truncate text-left text-sm font-medium text-white transition-colors hover:text-[#C3BCFF]"
            >
              {job.title}
            </button>
            <p className="mt-0.5 truncate text-[11px] text-[#9B8CFF]">
              {job.companyName} · {job.department}
            </p>
          </div>
        </div>

        <ModerationBadge status={job.approvalStatus} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        <div className="col-span-2">
          <p className="text-[10px] tracking-[0.1em] text-zinc-500 uppercase">
            Recruiter
          </p>
          <p className="mt-1 truncate text-xs text-zinc-200">
            {job.recruiterName || "Platform listing"}
          </p>
          <p className="mt-0.5 truncate text-[10px] text-zinc-500">
            {job.recruiterEmail || "No recruiter account"}
          </p>
        </div>

        <div>
          <p className="text-[10px] tracking-[0.1em] text-zinc-500 uppercase">
            Location
          </p>
          <p className="mt-1 text-xs text-zinc-200">
            {formatLocation(job)}
          </p>
        </div>

        <div>
          <p className="text-[10px] tracking-[0.1em] text-zinc-500 uppercase">
            Type
          </p>
          <p className="mt-1 text-xs text-zinc-200">{job.jobType}</p>
        </div>

        <div>
          <p className="text-[10px] tracking-[0.1em] text-zinc-500 uppercase">
            Salary
          </p>
          <p className="mt-1 text-xs whitespace-nowrap text-zinc-200">
            {salary.range}{" "}
            <span className="text-zinc-500">/ {salary.unit}</span>
          </p>
        </div>

        <div>
          <p className="text-[10px] tracking-[0.1em] text-zinc-500 uppercase">
            Posted
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            {job.postedAgo || formatDate(job.createdAt)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
        <button
          type="button"
          onClick={() => onView(job)}
          className="text-[11px] font-medium text-zinc-400 transition-colors hover:text-white"
        >
          View details
        </button>

        <JobReviewActions
          job={job}
          busy={busy}
          onDecision={onDecision}
        />
      </div>
    </li>
  )
}
