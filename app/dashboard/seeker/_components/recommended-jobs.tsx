"use client"

import { useState } from "react"

import type { Job } from "@/app/dashboard/recruiter/_data/jobData"
import { JobCard } from "@/app/dashboard/seeker/jobs/_components/job-card"
import { toast } from "@/components/ui/toast"
import { saveJobAction, unsaveJobAction } from "@/lib/actions/saved-job-actions"

function jobId(job: Job) {
  return job._id || job.id || ""
}

/**
 * The three recommended cards on the student dashboard.
 *
 * They behave like every other job card: the bookmark saves the role to the
 * account straight away, without a page reload.
 */
export function RecommendedJobs({
  jobs,
  savedJobIds,
}: {
  jobs: Job[]
  savedJobIds: string[]
}) {
  const [savedIds, setSavedIds] = useState<string[]>(savedJobIds)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function toggleSave(job: Job) {
    const id = jobId(job)
    if (!id || busyId === id) return

    const isSaved = savedIds.includes(id)

    setBusyId(id)
    // Optimistic: flip the bookmark now, restore it if the API says no.
    setSavedIds((current) =>
      isSaved ? current.filter((item) => item !== id) : [...current, id]
    )

    try {
      if (isSaved) {
        await unsaveJobAction(id)
      } else {
        await saveJobAction(id)
      }

      toast.add({
        title: isSaved ? "Removed from saved jobs" : "Job saved",
        description: isSaved
          ? `${job.title} was removed from your saved jobs.`
          : `${job.title} is waiting in your saved jobs.`,
        type: "info",
      })
    } catch (error) {
      setSavedIds((current) =>
        isSaved ? [...current, id] : current.filter((item) => item !== id)
      )

      toast.add({
        title: "Could not update saved jobs",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {jobs.map((job) => (
        <li key={jobId(job)} className="min-w-0">
          <JobCard
            job={job}
            view="grid"
            saved={savedIds.includes(jobId(job))}
            onToggleSave={toggleSave}
          />
        </li>
      ))}
    </ul>
  )
}
