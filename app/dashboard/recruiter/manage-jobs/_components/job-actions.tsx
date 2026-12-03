"use client"

/**
 * Row actions for Manage Jobs: quick Update & Delete buttons plus the
 * three-dot dropdown (View Details, View Applications, Update Job, Delete Job).
 */

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { Eye, MoreVertical, Pencil, Trash2, Users } from "lucide-react"

import { toast } from "@/components/ui/toast"
import type { Job } from "../../_data/jobData"

type JobActionsProps = {
  job: Job
  onView: (job: Job) => void
  onEdit: (job: Job) => void
  onRequestDelete: (job: Job) => void
}

export function JobActions({
  job,
  onView,
  onEdit,
  onRequestDelete,
}: JobActionsProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [menu, setMenu] = useState<{ top: number; right: number } | null>(null)

  const jobId = job._id || job.id
  const applicationsHref = jobId
    ? `/dashboard/recruiter/applications?jobId=${jobId}`
    : "#"

  useEffect(() => {
    if (!menu) return

    function closeMenu() {
      setMenu(null)
    }

    window.addEventListener("scroll", closeMenu, true)
    window.addEventListener("resize", closeMenu)

    return () => {
      window.removeEventListener("scroll", closeMenu, true)
      window.removeEventListener("resize", closeMenu)
    }
  }, [menu])

  function toggleMenu() {
    if (menu) {
      setMenu(null)
      return
    }

    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return

    const menuHeight = 206
    const openUp = rect.bottom + menuHeight > window.innerHeight

    setMenu({
      top: openUp ? rect.top - menuHeight - 6 : rect.bottom + 6,
      right: Math.max(8, window.innerWidth - rect.right),
    })
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleMenu}
        title="More actions"
        aria-label={`More actions for ${job.title}`}
        aria-haspopup="menu"
        aria-expanded={Boolean(menu)}
        className="inline-flex size-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/5 hover:text-white"
      >
        <MoreVertical className="size-4" aria-hidden="true" />
      </button>

      {menu && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setMenu(null)}
          />

          <div
            role="menu"
            style={{ top: menu.top, right: menu.right }}
            className="fixed z-50 w-48 rounded-xl border border-white/10 bg-[#14141B] p-1.5 shadow-2xl shadow-black/60"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null)
                onView(job)
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              <Eye className="size-3.5" aria-hidden="true" />
              View Details
            </button>

            <Link
              href={applicationsHref}
              role="menuitem"
              onClick={(event) => {
                if (!jobId) {
                  event.preventDefault()
                  toast.add({
                    title: "Job ID Not Found!",
                    description: "This job ID could not be found.",
                    type: "error",
                  })
                  return
                }
                setMenu(null)
              }}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              <Users className="size-3.5" aria-hidden="true" />
              View Applications
            </Link>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null)
                onEdit(job)
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Update Job
            </button>

            <div className="my-1 border-t border-white/[0.07]" />

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null)
                onRequestDelete(job)
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-400 transition hover:bg-rose-500/10"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Delete Job
            </button>
          </div>
        </>
      )}
    </>
  )
}
