import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { AlertCircle, ArrowUpRight, Loader2, Sparkles } from "lucide-react"

import type { DashboardRole, ModerationStatus } from "@/lib/admin-types"
import { MODERATION_LABEL, ROLE_LABEL } from "@/lib/admin-types"
import { cn } from "@/lib/utils"

/** Shared visual pieces so every admin page matches the seeker/recruiter UI. */

export function AdminHero({
  badge,
  title,
  description,
  children,
}: {
  badge: string
  title: React.ReactNode
  description: string
  children?: React.ReactNode
}) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0C0C11] px-5 py-8 sm:px-8 sm:py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,101,255,0.28),transparent_55%),radial-gradient(ellipse_at_80%_120%,rgba(56,189,248,0.18),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)] [background-size:36px_36px] opacity-[0.12]"
      />

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C65FF]/30 bg-[#7C65FF]/10 px-3 py-1 text-[11px] font-medium text-[#C3BCFF]">
            <Sparkles className="size-3" aria-hidden="true" />
            {badge}
          </span>

          <h1 className="mt-4 max-w-2xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>

          <p className="mt-2.5 max-w-xl text-sm leading-6 text-zinc-400">
            {description}
          </p>
        </div>

        {children ? (
          <div className="flex flex-wrap items-center gap-2">{children}</div>
        ) : null}
      </div>
    </section>
  )
}

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: LucideIcon
  label: string
  value: string | number
  hint: string
  accent: string
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4 transition-colors hover:border-white/15">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 size-24 rounded-full opacity-30 blur-2xl transition-opacity group-hover:opacity-60"
        style={{ background: accent }}
      />

      <div className="relative flex items-center justify-between gap-2">
        <span className="text-[10px] font-medium tracking-[0.14em] text-zinc-500 uppercase">
          {label}
        </span>
        <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
          <Icon className="size-3.5" aria-hidden="true" />
        </span>
      </div>

      <p className="relative mt-3 text-2xl font-semibold tracking-tight text-white">
        {typeof value === "number" ? value.toLocaleString() : value}
      </p>
      <p className="relative mt-0.5 truncate text-[11px] text-zinc-500">
        {hint}
      </p>
    </div>
  )
}

export function PanelHeader({
  icon: Icon,
  title,
  hint,
  href,
  linkLabel,
}: {
  icon: LucideIcon
  title: string
  hint?: string
  href?: string
  linkLabel?: string
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
          <Icon className="size-3.5" aria-hidden="true" />
        </span>

        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {hint ? (
            <p className="mt-0.5 text-[11px] text-zinc-500">{hint}</p>
          ) : null}
        </div>
      </div>

      {href && linkLabel ? (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-1.5 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none"
        >
          {linkLabel}
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  )
}

const MODERATION_STYLE: Record<ModerationStatus, string> = {
  approved: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  pending: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  rejected: "border-rose-500/20 bg-rose-500/10 text-rose-300",
}

const MODERATION_DOT: Record<ModerationStatus, string> = {
  approved: "bg-emerald-400",
  pending: "bg-amber-400",
  rejected: "bg-rose-400",
}

export function ModerationBadge({
  status,
  className,
}: {
  status: ModerationStatus
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium whitespace-nowrap",
        MODERATION_STYLE[status],
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", MODERATION_DOT[status])}
      />
      {MODERATION_LABEL[status]}
    </span>
  )
}

const ROLE_STYLE: Record<DashboardRole, string> = {
  seeker: "border-[#7C65FF]/30 bg-[#7C65FF]/10 text-[#C3BCFF]",
  recruiter: "border-sky-400/25 bg-sky-400/10 text-sky-300",
  admin: "border-amber-400/25 bg-amber-400/10 text-amber-300",
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase()
  const paid = normalized === "paid"
  const failed = ["failed", "canceled", "cancelled", "expired"].includes(
    normalized
  )

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium whitespace-nowrap capitalize",
        paid
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
          : failed
            ? "border-rose-500/20 bg-rose-500/10 text-rose-300"
            : "border-amber-500/20 bg-amber-500/10 text-amber-300"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          paid ? "bg-emerald-400" : failed ? "bg-rose-400" : "bg-amber-400"
        )}
      />
      {paid ? "Paid" : failed ? "Failed" : status || "Pending"}
    </span>
  )
}

export function RoleBadge({ role }: { role: DashboardRole }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium",
        ROLE_STYLE[role]
      )}
    >
      {ROLE_LABEL[role]}
    </span>
  )
}

export function LoadingPanel({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-12 text-center">
      <Loader2
        className="mx-auto size-6 animate-spin text-[#7C65FF]"
        aria-hidden="true"
      />
      <p className="mt-3 text-sm text-zinc-400">{label}</p>
    </div>
  )
}

export function ErrorPanel({
  title = "Could not load this page",
  message,
  onRetry,
}: {
  title?: string
  message: string
  onRetry?: () => void
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-10 text-center">
      <AlertCircle
        className="mx-auto size-8 text-rose-400/80"
        aria-hidden="true"
      />
      <h2 className="mt-3 text-sm font-semibold text-white">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-zinc-500">
        {message}
      </p>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex h-9 items-center rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
        >
          Try again
        </button>
      ) : null}
    </div>
  )
}

export function EmptyPanel({
  icon: Icon,
  title,
  message,
  children,
}: {
  icon: LucideIcon
  title: string
  message: string
  children?: React.ReactNode
}) {
  return (
    <div className="p-8 text-center">
      <span className="mx-auto flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-zinc-500">
        <Icon className="size-5" aria-hidden="true" />
      </span>

      <h3 className="mt-3 text-sm font-semibold text-white">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-zinc-500">
        {message}
      </p>

      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  )
}
