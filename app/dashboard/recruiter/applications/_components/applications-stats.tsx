import { CheckCircle2, Clock, Sparkles, Users } from "lucide-react"

import type { ApplicationStatus } from "@/lib/actions/applications"

import type { RecruiterApplication } from "../_data/applications"

const IN_PROGRESS_STATUSES: ApplicationStatus[] = [
  "Review",
  "Shortlisted",
  "Interview",
]

export function ApplicationsStats({
  applications,
}: {
  applications: RecruiterApplication[]
}) {
  const total = applications.length
  const fresh = applications.filter(
    (application) => application.status === "Applied"
  ).length
  const inProgress = applications.filter((application) =>
    IN_PROGRESS_STATUSES.includes(application.status)
  ).length
  const hired = applications.filter(
    (application) => application.status === "Offered"
  ).length

  const stats = [
    {
      label: "Total applications",
      value: total,
      hint: "candidates across listings",
      icon: Users,
      accent: "rgba(124,101,255,0.55)",
    },
    {
      label: "New to review",
      value: fresh,
      hint: "recently submitted",
      icon: Sparkles,
      accent: "rgba(56,189,248,0.5)",
    },
    {
      label: "In pipeline",
      value: inProgress,
      hint: "review, shortlisted, interview",
      icon: Clock,
      accent: "rgba(251,191,36,0.5)",
    },
    {
      label: "Offers made",
      value: hired,
      hint: "reached offer stage",
      icon: CheckCircle2,
      accent: "rgba(52,211,153,0.45)",
    },
  ]

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map(({ label, value, hint, icon: Icon, accent }) => (
        <div
          key={label}
          className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4 transition-colors hover:border-white/15"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-10 size-24 rounded-full opacity-30 blur-2xl transition-opacity group-hover:opacity-60"
            style={{ background: accent }}
          />

          <div className="relative flex items-center justify-between gap-2">
            <dt className="text-[10px] font-medium tracking-[0.14em] text-zinc-500 uppercase">
              {label}
            </dt>
            <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
              <Icon className="size-3.5" aria-hidden="true" />
            </span>
          </div>

          <dd className="relative mt-3 text-2xl font-semibold tracking-tight text-white">
            {value.toLocaleString()}
          </dd>
          <p className="relative mt-0.5 truncate text-[11px] text-zinc-500">
            {hint}
          </p>
        </div>
      ))}
    </dl>
  )
}
