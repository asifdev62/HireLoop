"use client"

import { useRouter } from "next/navigation"

import { JobEditForm } from "../../../_components/job-edit-form"
import type { Job } from "../../../_data/jobData"

export function EditJobPageClient({ job }: { job: Job }) {
  const router = useRouter()

  return (
    <JobEditForm
      job={job}
      onCancel={() => router.push("/dashboard/recruiter/manage-jobs")}
      onSaved={() => {
        router.push("/dashboard/recruiter/manage-jobs")
        router.refresh()
      }}
    />
  )
}
