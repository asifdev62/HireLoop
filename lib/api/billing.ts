import "server-only"

import { apiFetch, readApiError } from "@/lib/core/server"

/**
 * Billing reads for the signed-in student.
 *
 * The API resolves the user id from the verified session, so a student can
 * only ever read their own plan and payment history.
 */

export type BillingPayment = {
  id: string
  sessionId: string
  status: string
  paymentStatus: string
  email: string
  plan: string
  amount: number | null
  currency: string
  date: string | null
}

export type BillingSummary = {
  premium: boolean
  plan: string
  applications: {
    used: number
    /** `null` means unlimited (premium). */
    limit: number | null
  }
  payments: BillingPayment[]
}

function readString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback
}

function readNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

function parsePayment(raw: unknown): BillingPayment | null {
  if (!raw || typeof raw !== "object") return null

  const data = raw as Record<string, unknown>
  const id = readString(data.id)

  if (!id) return null

  return {
    id,
    sessionId: readString(data.sessionId),
    status: readString(data.status),
    paymentStatus: readString(data.paymentStatus),
    email: readString(data.email),
    plan: readString(data.plan, "Student Pro"),
    amount: readNumber(data.amount),
    currency: readString(data.currency, "USD").toUpperCase(),
    date: typeof data.date === "string" ? data.date : null,
  }
}

/** The signed-in student's plan, application usage, and payments. */
export async function getMyBilling(): Promise<BillingSummary> {
  const response = await apiFetch("/billing/me")

  if (!response.ok) {
    throw new Error(
      await readApiError(response, "Could not load your billing details")
    )
  }

  const data: unknown = await response.json()
  const payload =
    data && typeof data === "object" ? (data as Record<string, unknown>) : {}

  const applications =
    payload.applications && typeof payload.applications === "object"
      ? (payload.applications as Record<string, unknown>)
      : {}

  return {
    premium: payload.premium === true,
    plan: readString(payload.plan, "Free"),
    applications: {
      used: typeof applications.used === "number" ? applications.used : 0,
      limit: typeof applications.limit === "number" ? applications.limit : null,
    },
    payments: Array.isArray(payload.payments)
      ? payload.payments
          .map(parsePayment)
          .filter((payment): payment is BillingPayment => payment !== null)
      : [],
  }
}
