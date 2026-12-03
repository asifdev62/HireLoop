"use client"

import { useEffect } from "react"
import { Pencil, X } from "lucide-react"

import { JobEditForm } from "../../_components/job-edit-form"
import type { Job } from "../../_data/jobData"

export function EditJobModal({
  job,
  onClose,
  onSaved,
}: {
  job: Job
  onClose: () => void
  onSaved: (updatedJob: Job) => void
}) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose()
      }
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
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-job-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="dark-scrollbar max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0B0B10] shadow-2xl shadow-black/70"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/[0.07] bg-[#0B0B10]/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#7C65FF]/30 bg-[#7C65FF]/15 text-[#C3BCFF]">
              <Pencil className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="edit-job-modal-title"
                className="truncate text-base font-semibold text-white"
              >
                Update Job Listing
              </h2>
              <p className="mt-0.5 truncate text-[11px] text-zinc-400">
                {job.title} · {job.companyName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close update modal"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/5 hover:text-white"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <JobEditForm
            job={job}
            compact
            onCancel={onClose}
            onSaved={(updatedJob) => {
              onSaved(updatedJob)
              onClose()
            }}
          />
        </div>
      </div>
    </div>
  )
}
