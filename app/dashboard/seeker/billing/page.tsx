import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  CreditCard,
  Gem,
  Lock,
  Receipt,
  Sparkles,
} from "lucide-react"

import type { BillingSummary } from "@/lib/api/billing"
import { getMyBilling } from "@/lib/api/billing"
import { requireUser } from "@/lib/core/server"

import { UpgradeButton } from "./_components/upgrade-button"

export const metadata: Metadata = {
  title: "Billing · Hireloop",
  description: "Your Hireloop plan, application usage, and payment history.",
}

const FREE_FEATURES = [
  "Up to 2 job applications",
  "Save unlimited jobs",
  "Track every application status",
  "Resume and portfolio links",
]

const PRO_FEATURES = [
  "Unlimited job applications",
  "Track every application status",
  "Keep your full application history",
  "Apply with resume, cover letter and portfolio",
]

function formatMoney(amount: number | null, currency: string) {
  if (amount === null) return "—"

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount)
  } catch {
    return `$${amount.toFixed(2)}`
  }
}

function formatDate(value: string | null) {
  if (!value) return "—"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function shortId(value: string) {
  if (!value) return "—"

  return value.length > 22 ? `${value.slice(0, 12)}…${value.slice(-6)}` : value
}

function PaymentStatus({
  payment,
}: {
  payment: BillingSummary["payments"][number]
}) {
  const paid = payment.paymentStatus.toLowerCase() === "paid"

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
        paid
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          : "border-amber-500/20 bg-amber-500/10 text-amber-400"
      }`}
    >
      {paid ? "Paid" : payment.status || "Pending"}
    </span>
  )
}

export default async function SeekerBillingPage() {
  const session = await requireUser()

  let billing: BillingSummary | null = null

  try {
    billing = await getMyBilling()
  } catch (error) {
    console.error("Failed to load billing details:", error)
  }

  const premium = billing?.premium === true
  const used = billing?.applications.used ?? 0
  const limit = billing?.applications.limit ?? null
  const usagePercent =
    limit && limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 100
  const limitReached = limit !== null && used >= limit

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pt-6">
        {/* Hero ----------------------------------------------------------- */}
        <section className="relative isolate overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0C0C11] px-5 py-8 sm:px-8 sm:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,101,255,0.28),transparent_55%),radial-gradient(ellipse_at_80%_120%,rgba(56,189,248,0.18),transparent_60%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)] [background-size:36px_36px] opacity-[0.12]"
          />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C65FF]/30 bg-[#7C65FF]/10 px-3 py-1 text-[11px] font-medium text-[#C3BCFF]">
                <CreditCard className="size-3" aria-hidden="true" />
                Billing
              </span>

              <h1 className="mt-4 max-w-2xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                Your plan,{" "}
                <span className="bg-gradient-to-r from-[#C3BCFF] via-[#8B7BFF] to-[#38BDF8] bg-clip-text text-transparent">
                  without surprises
                </span>
                .
              </h1>

              <p className="mt-2.5 max-w-xl text-sm leading-6 text-zinc-400">
                {billing === null
                  ? "We could not reach the billing service just now. Your plan is unchanged."
                  : premium
                    ? "Student Pro is active. Apply to as many roles as you like and keep the full history."
                    : "You are on the Free plan. Upgrade once when you are ready to apply without limits."}
              </p>
            </div>

            <Link
              href="/pricing"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
            >
              Compare plans
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {billing === null ? (
          <div className="mt-4 flex flex-col gap-2 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-[11px] text-amber-200/90 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Billing details could not be loaded. Nothing has been charged.
            </span>
            <Link
              href="/dashboard/seeker/billing"
              className="shrink-0 font-medium text-amber-100 underline underline-offset-2 hover:text-white"
            >
              Try again
            </Link>
          </div>
        ) : null}

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Left column ------------------------------------------------- */}
          <div className="min-w-0 space-y-5">
            {/* Current plan -------------------------------------------- */}
            <section
              aria-label="Current plan"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
                    <CreditCard className="size-3.5" aria-hidden="true" />
                  </span>

                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Current plan
                    </h2>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      Signed in as {session.user.email}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                    premium
                      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                      : "border-white/10 bg-white/[0.04] text-zinc-400"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${premium ? "bg-emerald-400" : "bg-zinc-500"}`}
                  />
                  {premium ? "Active" : "Free"}
                </span>
              </div>

              <div className="p-4 sm:p-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-white">
                      {billing?.plan ?? "Free"}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-zinc-400">
                      {premium
                        ? "One-time upgrade. Unlimited applications, tracked end to end."
                        : "Everything you need to start applying. Upgrade when you need more."}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-semibold tracking-tight text-white">
                      {premium ? "$20" : "$0"}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {premium ? "one-time" : "free forever"}
                    </p>
                  </div>
                </div>

                {/* Usage ------------------------------------------------ */}
                <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#111118] p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[10px] font-medium tracking-[0.14em] text-zinc-500 uppercase">
                      Applications
                    </p>
                    <p className="text-[11px] font-medium text-zinc-300">
                      {limit === null
                        ? `${used.toLocaleString()} sent · Unlimited`
                        : `${used.toLocaleString()} of ${limit} used`}
                    </p>
                  </div>

                  <div
                    role="progressbar"
                    aria-valuenow={usagePercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Application usage"
                    className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]"
                  >
                    <div
                      className={`h-full rounded-full ${
                        limitReached
                          ? "bg-amber-400"
                          : "bg-gradient-to-r from-[#7C65FF] to-[#38BDF8]"
                      }`}
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>

                  <p className="mt-2 text-[11px] leading-5 text-zinc-500">
                    {limit === null
                      ? "You can apply to every open role on Hireloop."
                      : limitReached
                        ? "You have reached the Free plan limit. Upgrade to keep applying."
                        : `${limit - used} ${
                            limit - used === 1 ? "application" : "applications"
                          } left on the Free plan.`}
                  </p>
                </div>

                {/* Features --------------------------------------------- */}
                <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {(premium ? PRO_FEATURES : FREE_FEATURES).map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-[11px] leading-5 text-zinc-300"
                    >
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#7C65FF]/15 text-[#C3BCFF]">
                        <Check className="size-2.5" aria-hidden="true" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Payment history ---------------------------------------- */}
            <section
              aria-label="Payment history"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
                <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
                  <Receipt className="size-3.5" aria-hidden="true" />
                </span>

                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Payment history
                  </h2>
                  <p className="mt-0.5 text-[11px] text-zinc-500">
                    Every charge on your account
                  </p>
                </div>
              </div>

              {!billing || billing.payments.length === 0 ? (
                <div className="p-8 text-center">
                  <span className="mx-auto flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-zinc-500">
                    <Receipt className="size-5" aria-hidden="true" />
                  </span>

                  <h3 className="mt-3 text-sm font-semibold text-white">
                    No payments yet
                  </h3>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-zinc-500">
                    {premium
                      ? "Your upgrade is active but the receipt has not synced yet. It will appear here shortly."
                      : "When you upgrade to Student Pro, the receipt shows up here."}
                  </p>
                </div>
              ) : (
                <>
                  <div className="dark-scrollbar hidden overflow-x-auto md:block">
                    <table className="w-full min-w-160 border-collapse text-left">
                      <thead>
                        <tr className="border-b border-white/[0.07] bg-white/[0.02]">
                          {[
                            "Date",
                            "Plan",
                            "Amount",
                            "Status",
                            "Reference",
                          ].map((label) => (
                            <th
                              key={label}
                              scope="col"
                              className="px-4 py-3 text-[10px] font-medium tracking-[0.12em] whitespace-nowrap text-zinc-500 uppercase"
                            >
                              {label}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {billing.payments.map((payment) => (
                          <tr
                            key={payment.id}
                            className="border-b border-white/[0.06] last:border-0 hover:bg-white/[0.02]"
                          >
                            <td className="px-4 py-3.5 text-xs whitespace-nowrap text-zinc-300">
                              {formatDate(payment.date)}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-zinc-300">
                              {payment.plan}
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium whitespace-nowrap text-white">
                              {formatMoney(payment.amount, payment.currency)}
                            </td>
                            <td className="px-4 py-3.5">
                              <PaymentStatus payment={payment} />
                            </td>
                            <td className="px-4 py-3.5">
                              <code
                                title={payment.sessionId}
                                className="font-mono text-[10px] text-zinc-500"
                              >
                                {shortId(payment.sessionId)}
                              </code>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <ul className="divide-y divide-white/[0.06] md:hidden">
                    {billing.payments.map((payment) => (
                      <li key={payment.id} className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-white">
                              {payment.plan}
                            </p>
                            <p className="mt-0.5 text-[11px] text-zinc-500">
                              {formatDate(payment.date)}
                            </p>
                          </div>
                          <PaymentStatus payment={payment} />
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-2.5">
                          <span className="text-[11px] text-zinc-400">
                            {formatMoney(payment.amount, payment.currency)}
                          </span>
                          <code
                            title={payment.sessionId}
                            className="font-mono text-[10px] text-zinc-600"
                          >
                            {shortId(payment.sessionId)}
                          </code>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </div>

          {/* Right column ------------------------------------------------ */}
          <aside className="min-w-0 space-y-5">
            {premium ? (
              <section className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#0F1512] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 size-32 rounded-full bg-emerald-500/10 blur-2xl"
                />

                <span className="flex size-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                </span>

                <h2 className="mt-3 text-sm font-semibold text-white">
                  Student Pro is active
                </h2>
                <p className="mt-1 text-[11px] leading-5 text-zinc-400">
                  No application limits, full history, and every application
                  status in one place. Go find your next role.
                </p>

                <Link
                  href="/dashboard/seeker/jobs"
                  className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF]"
                >
                  Browse jobs
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </section>
            ) : (
              <section className="relative overflow-hidden rounded-2xl border border-[#7C65FF]/30 bg-gradient-to-b from-[#17142A] to-[#0F0F13] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 size-32 rounded-full bg-[#7C65FF]/20 blur-2xl"
                />

                <span className="flex size-9 items-center justify-center rounded-xl border border-[#7C65FF]/30 bg-[#7C65FF]/15 text-[#C3BCFF]">
                  <Gem className="size-4" aria-hidden="true" />
                </span>

                <div className="mt-3 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Student Pro
                    </h2>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      One-time upgrade
                    </p>
                  </div>
                  <p className="text-xl font-semibold tracking-tight text-white">
                    $20
                  </p>
                </div>

                <ul className="mt-3 space-y-2 border-t border-white/[0.07] pt-3">
                  {PRO_FEATURES.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-[11px] leading-5 text-zinc-300"
                    >
                      <Check
                        className="mt-1 size-3 shrink-0 text-[#C3BCFF]"
                        aria-hidden="true"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-4">
                  <UpgradeButton />
                </div>

                <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[10px] text-zinc-500">
                  <Lock className="size-3" aria-hidden="true" />
                  Secure checkout with Stripe
                </p>
              </section>
            )}

            {/* Billing info ------------------------------------------- */}
            <section
              aria-label="Billing details"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
            >
              <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-4 py-3.5">
                <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                </span>
                <h2 className="text-sm font-semibold text-white">
                  Billing details
                </h2>
              </div>

              <dl className="divide-y divide-white/[0.06] text-[11px]">
                <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <dt className="text-zinc-500">Billing email</dt>
                  <dd className="max-w-45 truncate font-medium text-zinc-300">
                    {session.user.email}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <dt className="text-zinc-500">Payment method</dt>
                  <dd className="font-medium text-zinc-300">Card · Stripe</dd>
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <dt className="text-zinc-500">Receipts</dt>
                  <dd className="font-medium text-zinc-300">
                    {billing ? billing.payments.length.toLocaleString() : "—"}
                  </dd>
                </div>
              </dl>

              <p className="border-t border-white/[0.06] px-4 py-3 text-[10px] leading-5 text-zinc-500">
                Card details are never stored on Hireloop. Every payment runs
                through Stripe&apos;s secure checkout.
              </p>
            </section>

            <section className="rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4">
              <span className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
                <Sparkles className="size-3.5" aria-hidden="true" />
              </span>
              <h2 className="mt-2.5 text-xs font-semibold text-white">
                Free plan, no pressure
              </h2>
              <p className="mt-1 text-[11px] leading-5 text-zinc-500">
                The Free plan never expires and needs no card. Upgrade only when
                the application limit starts getting in the way.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
