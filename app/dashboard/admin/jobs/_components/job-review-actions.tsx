"use client"

import { Check, Clock, X } from "lucide-react"

import type { AdminJob, ModerationStatus } from "@/lib/admin-types"
import { MODERATION_LABEL } from "@/lib/admin-types"
import { cn } from "@/lib/utils"

const OPTIONS: {
  status: ModerationStatus
  icon: typeof Check
  style: string
}[] = [
  {
    status: "approved",
    icon: Check,
    style:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20",
  },
  {
    status: "pending",
    icon: Clock,
    style:
      "border-amber-500/25 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20",
  },
  {
    status: "rejected",
    icon: X,
    style:
      "border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
  },
]

export function JobReviewActions({
  job,
  busy,
  onDecision,
  compact = false,
}: {
  job: AdminJob
  busy: boolean
  onDecision: (job: AdminJob, status: ModerationStatus) => void
  compact?: boolean
}) {
  return (
    <div className={cn("flex items-center gap-1.5", !compact && "flex-wrap")}>
      {OPTIONS.map(({ status, icon: Icon, style }) => {
        const active = job.approvalStatus === status

        return (
          <button
            key={status}
            type="button"
            onClick={() => onDecision(job, status)}
            disabled={busy || active}
            aria-pressed={active}
            aria-label={`${MODERATION_LABEL[status]} ${job.title}`}
            title={active ? `Already ${MODERATION_LABEL[status]}` : MODERATION_LABEL[status]}
            className={cn(
              "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border text-[10px] font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
              compact ? "w-8 px-0" : "px-2.5",
              style,
              active && "ring-1 ring-white/20 ring-inset disabled:opacity-100"
            )}
          >
            <Icon className="size-3" aria-hidden="true" />
            <span className={compact ? "sr-only" : undefined}>
              {MODERATION_LABEL[status]}
            </span>
          </button>
        )
      })}
    </div>
  )
}
