"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  CircleDashed,
  Clock,
  CreditCard,
  DollarSign,
  FileText,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from "lucide-react"

import { toast } from "@/components/ui/toast"
import type {
  AdminOverview,
  DashboardRole,
  ModerationStatus,
} from "@/lib/admin-types"
import { MODERATION_LABEL, ROLE_LABEL } from "@/lib/admin-types"
import { formatDate, formatMoney } from "@/lib/admin-format"
import { avatarClass } from "@/lib/application-display"
import { authClient } from "@/lib/auth-client"

import {
  AdminHero,
  EmptyPanel,
  ErrorPanel,
  LoadingPanel,
  ModerationBadge,
  PanelHeader,
  PaymentStatusBadge,
  RoleBadge,
  StatCard,
} from "./admin-ui"

const ROLE_BAR: Record<DashboardRole, string> = {
  seeker: "bg-[#7C65FF]",
  recruiter: "bg-sky-400",
  admin: "bg-amber-400",
}

const PIPELINE_BAR: Record<string, string> = {
  Applied: "bg-zinc-500",
  Review: "bg-amber-400",
  Shortlisted: "bg-sky-400",
  Interview: "bg-[#7C65FF]",
  Offered: "bg-emerald-400",
  Rejected: "bg-rose-400",
}

export function AdminDashboardView() {
  const { data: session } = authClient.useSession()

  const [data, setData] = useState<AdminOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyJobId, setBusyJobId] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    async function run() {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch("/api/admin/dashboard", {
          cache: "no-store",
        })
        const payload: unknown = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            payload &&
              typeof payload === "object" &&
              typeof (payload as { message?: unknown }).message === "string"
              ? (payload as { message: string }).message
              : "Could not load the admin dashboard"
          )
        }

        if (active) setData(payload as AdminOverview)
      } catch (loadError) {
        if (!active) return

        console.error("Failed to load the admin dashboard:", loadError)
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load the admin dashboard"
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    void run()

    return () => {
      active = false
    }
  }, [refreshKey])

  async function decide(jobId: string, status: ModerationStatus) {
    if (busyJobId) return

    setBusyJobId(jobId)

    try {
      const response = await fetch(`/api/admin/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalStatus: status }),
      })
      const payload: unknown = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          payload &&
            typeof payload === "object" &&
            typeof (payload as { message?: unknown }).message === "string"
            ? (payload as { message: string }).message
            : "Could not update the job"
        )
      }

      toast.add({
        title: `Job ${MODERATION_LABEL[status].toLowerCase()}`,
        description: "The moderation queue has been updated.",
        type: "success",
      })

      setRefreshKey((key) => key + 1)
    } catch (updateError) {
      console.error("Failed to moderate the job:", updateError)

      toast.add({
        title: "Update failed",
        description:
          updateError instanceof Error
            ? updateError.message
            : "Could not update the job.",
        type: "error",
      })
    } finally {
      setBusyJobId(null)
    }
  }

  const firstName = (session?.user?.name || session?.user?.email || "admin")
    .trim()
    .split(/\s+/)[0]

  const pendingJobs =
    data?.pendingJobs ?? []

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pt-6">
        <AdminHero
          badge="Admin dashboard"
          title={
            <>
              Welcome back,{" "}
              <span className="bg-gradient-to-r from-[#C3BCFF] via-[#8B7BFF] to-[#38BDF8] bg-clip-text text-transparent">
                {firstName}
              </span>
              .
            </>
          }
          description={
            data
              ? `${data.totals.pendingJobs.toLocaleString()} ${
                  data.totals.pendingJobs === 1 ? "job needs" : "jobs need"
                } a review decision, and the platform has ${data.totals.users.toLocaleString()} ${
                  data.totals.users === 1 ? "account" : "accounts"
                } across every role.`
              : "Moderate job posts, follow payments, and keep the whole platform healthy from one place."
          }
        >
          <Link
            href="/dashboard/admin/jobs"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none"
          >
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Review jobs
          </Link>

          <Link
            href="/dashboard/admin/payments"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            <CreditCard className="size-3.5" aria-hidden="true" />
            Payments
          </Link>

          <Link
            href="/dashboard/admin/users"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            <Users className="size-3.5" aria-hidden="true" />
            Manage users
          </Link>
        </AdminHero>

        {loading ? (
          <div className="mt-5">
            <LoadingPanel label="Loading platform data..." />
          </div>
        ) : error ? (
          <div className="mt-5">
            <ErrorPanel
              title="Could not load the dashboard"
              message={error}
              onRetry={() => setRefreshKey((key) => key + 1)}
            />
          </div>
        ) : data ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard
                icon={Users}
                label="Total users"
                value={data.totals.users}
                hint={`${data.totals.recruiters} recruiters · ${data.totals.seekers} seekers`}
                accent="rgba(124,101,255,0.55)"
              />
              <StatCard
                icon={BriefcaseBusiness}
                label="Job posts"
                value={data.totals.jobs}
                hint={`${data.totals.approvedJobs} approved · ${data.totals.rejectedJobs} rejected`}
                accent="rgba(56,189,248,0.5)"
              />
              <StatCard
                icon={Clock}
                label="Pending review"
                value={data.totals.pendingJobs}
                hint={
                  data.totals.pendingJobs === 0
                    ? "the queue is clear"
                    : "waiting for a decision"
                }
                accent="rgba(251,191,36,0.5)"
              />
              <StatCard
                icon={DollarSign}
                label="Revenue"
                value={formatMoney(data.totals.revenue, data.totals.currency)}
                hint={`${data.totals.paidPayments} paid payments`}
                accent="rgba(52,211,153,0.45)"
              />
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
              <div className="min-w-0 space-y-5">
                {/* Moderation queue ---------------------------------- */}
                <section
                  aria-label="Job moderation queue"
                  className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
                >
                  <PanelHeader
                    icon={ShieldCheck}
                    title="Job moderation queue"
                    hint={`${data.totals.pendingJobs} ${
                      data.totals.pendingJobs === 1 ? "job" : "jobs"
                    } waiting for a decision`}
                    href="/dashboard/admin/jobs"
                    linkLabel="Review all"
                  />

                  {pendingJobs.length === 0 ? (
                    <EmptyPanel
                      icon={Check}
                      title="The queue is clear"
                      message="Every submitted job has an approval decision. New submissions will show up here."
                    >
                      <Link
                        href="/dashboard/admin/jobs"
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
                      >
                        Open all jobs
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </EmptyPanel>
                  ) : (
                    <ul className="divide-y divide-white/[0.06]">
                      {pendingJobs.slice(0, 5).map((job) => (
                        <li
                          key={job.id}
                          className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              aria-hidden="true"
                              className={`flex size-9 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold ${avatarClass(
                                job.companyName
                              )}`}
                            >
                              {job.companyName.charAt(0).toUpperCase() || "J"}
                            </span>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-white">
                                {job.title}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                                {job.companyName} ·{" "}
                                {job.recruiterName || "Platform listing"}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <ModerationBadge status={job.approvalStatus} />

                            <button
                              type="button"
                              onClick={() => void decide(job.id, "approved")}
                              disabled={busyJobId === job.id}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 text-[10px] font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 disabled:pointer-events-none disabled:opacity-50"
                            >
                              <Check className="size-3" aria-hidden="true" />
                              Approve
                            </button>

                            <button
                              type="button"
                              onClick={() => void decide(job.id, "rejected")}
                              disabled={busyJobId === job.id}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 text-[10px] font-medium text-rose-300 transition-colors hover:bg-rose-500/20 disabled:pointer-events-none disabled:opacity-50"
                            >
                              <X className="size-3" aria-hidden="true" />
                              Reject
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Recent payments ----------------------------------- */}
                <section
                  aria-label="Recent payments"
                  className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
                >
                  <PanelHeader
                    icon={CreditCard}
                    title="Recent payments"
                    hint="Latest Stripe transactions"
                    href="/dashboard/admin/payments"
                    linkLabel="All payments"
                  />

                  {data.recentPayments.length === 0 ? (
                    <EmptyPanel
                      icon={CircleDashed}
                      title="No payments yet"
                      message="Stripe payments will appear here as soon as a user upgrades."
                    />
                  ) : (
                    <ul className="divide-y divide-white/[0.06]">
                      {data.recentPayments.map((payment) => (
                        <li
                          key={payment.id}
                          className="flex items-center gap-3 px-4 py-3.5 sm:px-5"
                        >
                          <span
                            aria-hidden="true"
                            className={`flex size-9 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold ${avatarClass(
                              payment.customerName
                            )}`}
                          >
                            {payment.customerName.charAt(0).toUpperCase() || "P"}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-white">
                              {payment.customerName}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                              {payment.plan} · {formatDate(payment.date)}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-xs font-semibold text-white">
                              {formatMoney(payment.amount, payment.currency)}
                            </p>
                            <div className="mt-1 flex justify-end">
                              <PaymentStatusBadge
                                status={payment.paymentStatus}
                              />
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>

              {/* Right column --------------------------------------- */}
              <aside className="min-w-0 space-y-5">
                {/* Role breakdown ---------------------------------- */}
                <section
                  aria-label="Accounts by role"
                  className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
                >
                  <PanelHeader
                    icon={Users}
                    title="Accounts by role"
                    hint={`${data.totals.users.toLocaleString()} total accounts`}
                  />

                  <div className="space-y-4 p-4">
                    {data.roleBreakdown.map(({ role, count }) => {
                      const percent =
                        data.totals.users === 0
                          ? 0
                          : Math.round((count / data.totals.users) * 100)

                      return (
                        <div key={role}>
                          <div className="flex items-center justify-between gap-3 text-[11px]">
                            <span className="inline-flex items-center gap-1.5 text-zinc-400">
                              <span
                                aria-hidden="true"
                                className={`size-1.5 rounded-full ${ROLE_BAR[role]}`}
                              />
                              {ROLE_LABEL[role]}
                            </span>
                            <span className="font-semibold text-white">
                              {count.toLocaleString()}
                            </span>
                          </div>

                          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className={`h-full rounded-full ${ROLE_BAR[role]}`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}

                    <p className="border-t border-white/[0.06] pt-3 text-[10px] leading-5 text-zinc-500">
                      {data.totals.premiumUsers.toLocaleString()} premium{" "}
                      {data.totals.premiumUsers === 1 ? "account" : "accounts"}{" "}
                      on paid plans.
                    </p>
                  </div>
                </section>

                {/* Application pipeline ---------------------------- */}
                <section
                  aria-label="Application pipeline"
                  className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
                >
                  <PanelHeader
                    icon={FileText}
                    title="Application pipeline"
                    hint={`${data.totals.applications.toLocaleString()} total applications`}
                  />

                  {data.applicationPipeline.length === 0 ? (
                    <p className="px-4 py-6 text-center text-[11px] leading-5 text-zinc-500">
                      No applications have been submitted yet.
                    </p>
                  ) : (
                    <div className="space-y-3 p-4">
                      {data.applicationPipeline.map(({ status, count }) => {
                        const max = Math.max(
                          1,
                          ...data.applicationPipeline.map((item) => item.count)
                        )

                        return (
                          <div key={status}>
                            <div className="flex items-center justify-between gap-3 text-[11px]">
                              <span className="text-zinc-400">{status}</span>
                              <span className="font-semibold text-white">
                                {count.toLocaleString()}
                              </span>
                            </div>

                            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                              <div
                                className={`h-full rounded-full ${
                                  PIPELINE_BAR[status] ?? "bg-zinc-500"
                                }`}
                                style={{
                                  width: `${Math.round((count / max) * 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </section>

                {/* Recent signups ---------------------------------- */}
                <section
                  aria-label="Newest accounts"
                  className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
                >
                  <PanelHeader
                    icon={UserRound}
                    title="Newest accounts"
                    hint="Latest signups"
                    href="/dashboard/admin/users"
                    linkLabel="All users"
                  />

                  {data.recentUsers.length === 0 ? (
                    <p className="px-4 py-6 text-center text-[11px] leading-5 text-zinc-500">
                      New accounts will appear here.
                    </p>
                  ) : (
                    <ul className="divide-y divide-white/[0.06]">
                      {data.recentUsers.map((user) => (
                        <li
                          key={user.id}
                          className="flex items-center gap-2.5 px-4 py-2.5"
                        >
                          <span
                            aria-hidden="true"
                            className={`flex size-8 shrink-0 items-center justify-center rounded-lg border text-[11px] font-semibold ${avatarClass(
                              user.name
                            )}`}
                          >
                            {user.name.charAt(0).toUpperCase() || "U"}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-white">
                              {user.name}
                            </p>
                            <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                              {user.email}
                            </p>
                          </div>

                          <RoleBadge role={user.role} />
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </aside>
            </div>

            {/* Top companies ---------------------------------------- */}
            {data.topCompanies.length > 0 ? (
              <section className="mt-6" aria-label="Top companies">
                <div className="mb-3 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Top hiring companies
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Companies with the most job posts on Hireloop.
                    </p>
                  </div>

                  <Link
                    href="/dashboard/admin/jobs"
                    className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-white"
                  >
                    Browse jobs
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {data.topCompanies.map((company, index) => (
                    <div
                      key={company.name}
                      className="rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4 transition-colors hover:border-white/15"
                    >
                      <span className="text-[10px] font-medium tracking-[0.12em] text-zinc-600 uppercase">
                        #{index + 1}
                      </span>
                      <p className="mt-2 truncate text-sm font-semibold text-white">
                        {company.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {company.jobs.toLocaleString()}{" "}
                        {company.jobs === 1 ? "job post" : "job posts"}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  )
}
