"use client"

import { useEffect, useState } from "react"
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react"

import type { Job } from "../../_data/jobData"

export function DeleteJobModal({
  job,
  onClose,
  onConfirm,
}: {
  job: Job
  onClose: () => void
  onConfirm: (id: string) => Promise<boolean>
}) {
  const [deleting, setDeleting] = useState(false)
  const jobId = job._id || job.id || ""

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !deleting) {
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
  }, [deleting, onClose])

  async function handleConfirm() {
    if (!jobId) return
    setDeleting(true)
    try {
      const ok = await onConfirm(jobId)
      if (ok) onClose()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => !deleting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-job-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0F0F13] shadow-2xl shadow-black/70"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-400">
              <AlertTriangle className="size-4" aria-hidden="true" />
            </span>
            <h2 id="delete-job-title" className="text-sm font-semibold text-white">
              Delete Job Listing
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            aria-label="Close delete dialog"
            className="inline-flex size-7 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-sm leading-6 text-zinc-300">
            Are you sure you want to permanently delete{" "}
            <span className="font-semibold text-white">{job.title}</span> at{" "}
            <span className="font-medium text-zinc-200">{job.companyName}</span>?
          </p>
          <p className="mt-2 text-xs leading-5 text-zinc-500">
            This removes the listing from public search immediately and cannot be
            undone. Existing candidate application snapshots remain visible to
            applicants.
          </p>

          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="inline-flex h-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-4 text-xs font-medium text-zinc-300 transition hover:border-white/25 hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={deleting}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:pointer-events-none disabled:opacity-50"
            >
              {deleting ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="size-3.5" aria-hidden="true" />
              )}
              {deleting ? "Deleting..." : "Delete job"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
