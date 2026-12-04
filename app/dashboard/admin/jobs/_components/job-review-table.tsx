"use client"

import type { AdminJob, ModerationStatus } from "@/lib/admin-types"
import { formatDate, formatSalary } from "@/lib/admin-format"
import { avatarClass } from "@/lib/application-display"

import { ModerationBadge } from "../../_components/admin-ui"
import { JobReviewActions } from "./job-review-actions"

const COLUMNS = [
  "Job",
  "Recruiter",
  "Type",
  "Salary",
  "Posted",
  "Review",
]

export function JobReviewTable({
  jobs,
  busyJobId,
  onDecision,
  onView,
}: {
  jobs: AdminJob[]
  busyJobId: string | null
  onDecision: (job: AdminJob, status: ModerationStatus) => void
  onView: (job: AdminJob) => void
}) {
  return (
    <div className="dark-scrollbar hidden overflow-x-auto xl:block">
      <table className="w-full min-w-[980px] border-collapse text-left">
        <thead>
          <tr className="border-b border-white/[0.07] bg-white/[0.02]">
            {COLUMNS.map((label) => (
              <th
                key={label}
                scope="col"
                className="px-4 py-3 text-[10px] font-medium tracking-[0.12em] whitespace-nowrap text-zinc-500 uppercase"
              >
                {label}
              </th>
            ))}

            <th
              scope="col"
              className="px-4 py-3 text-right text-[10px] font-medium tracking-[0.12em] whitespace-nowrap text-zinc-500 uppercase"
            >
              Actions
            </th>
          </tr>
        </thead>

        <tbody>
          {jobs.map((job) => {
            const salary = formatSalary(job)
            const busy = busyJobId === job.id

            return (
              <tr
                key={job.id}
                className="border-b border-white/[0.05] transition last:border-0 hover:bg-white/[0.02]"
              >
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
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
                        className="max-w-[240px] truncate text-left text-sm font-medium text-white transition-colors hover:text-[#C3BCFF]"
                      >
                        {job.title}
                      </button>
                      <p className="mt-0.5 truncate text-[11px] text-[#9B8CFF]">
                        {job.companyName} · {job.department}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  <p className="max-w-[170px] truncate text-xs font-medium text-zinc-200">
                    {job.recruiterName || "Platform listing"}
                  </p>
                  <p className="mt-0.5 max-w-[170px] truncate text-[10px] text-zinc-500">
                    {job.recruiterEmail || "No recruiter account"}
                  </p>
                </td>

                <td className="px-4 py-3.5">
                  <span className="inline-flex rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] whitespace-nowrap text-zinc-300">
                    {job.jobType}
                  </span>
                </td>

                <td className="px-4 py-3.5 text-xs whitespace-nowrap text-zinc-200">
                  {salary.range}{" "}
                  <span className="text-zinc-500">/ {salary.unit}</span>
                </td>

                <td className="px-4 py-3.5 text-xs whitespace-nowrap text-zinc-400">
                  {job.postedAgo || formatDate(job.createdAt)}
                </td>

                <td className="px-4 py-3.5">
                  <ModerationBadge status={job.approvalStatus} />
                </td>

                <td className="px-4 py-3.5">
                  <div className="flex justify-end">
                    <JobReviewActions
                      job={job}
                      busy={busy}
                      onDecision={onDecision}
                      compact
                    />
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
