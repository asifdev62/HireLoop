import type { AdminJob } from "./admin-types"
import type { SeekerProfile } from "./profile"
import { ADMIN_PROFILE_CHECKLIST } from "./admin-types"

/** Formatting helpers shared by the admin dashboard, jobs, and payments pages. */

const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
})

const SALARY_UNITS: Record<string, string> = {
  "per hour": "hr",
  "per day": "day",
  "per month": "mo",
  "per year": "yr",
}

export function formatMoney(amount: number | null, currency = "USD") {
  if (amount === null || !Number.isFinite(amount)) return "—"

  try {
    const whole = amount % 1 === 0

    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    }).format(amount)
  } catch {
    return `$${amount.toFixed(2)}`
  }
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "—"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function formatSalary(job: AdminJob) {
  const unit = SALARY_UNITS[job.salaryFrequency] ?? job.salaryFrequency
  const min = compactNumber.format(Number(job.minSalary)).toLowerCase()
  const max = compactNumber.format(Number(job.maxSalary)).toLowerCase()

  return {
    range: `$${min} - $${max}`,
    unit,
  }
}

export function formatLocation(job: AdminJob) {
  return job.isRemote ? `Remote (${job.location})` : job.location
}

export function shortId(value: string, visible = 18) {
  if (!value) return "—"
  if (value.length <= visible) return value

  return `${value.slice(0, visible)}…`
}

export function adminProfileCompleteness(profile: SeekerProfile) {
  const missing = ADMIN_PROFILE_CHECKLIST.filter(
    ({ key }) => !String(profile[key] ?? "").trim()
  ).map(({ label }) => label)

  const total = ADMIN_PROFILE_CHECKLIST.length
  const completed = total - missing.length

  return {
    completed,
    total,
    missing,
    percent: Math.round((completed / total) * 100),
  }
}
