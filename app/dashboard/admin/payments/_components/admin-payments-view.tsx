"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  CreditCard,
  DollarSign,
  LayoutDashboard,
  Receipt,
  RefreshCw,
  Search,
  Users,
  Wallet,
} from "lucide-react"

import { TablePagination } from "@/components/table-pagination"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { AdminPayment } from "@/lib/admin-types"
import { formatDate, formatMoney, shortId } from "@/lib/admin-format"
import { avatarClass } from "@/lib/application-display"

import {
  AdminHero,
  EmptyPanel,
  ErrorPanel,
  LoadingPanel,
  PaymentStatusBadge,
  StatCard,
} from "../../_components/admin-ui"

const PAGE_SIZE = 8
const selectContentClass = "border-white/10 bg-[#16161D] text-white"

type PaymentFilter = "all" | "paid" | "pending" | "failed"

function paymentBucket(status: string): Exclude<PaymentFilter, "all"> {
  const normalized = status.toLowerCase()

  if (normalized === "paid") return "paid"

  if (["failed", "canceled", "cancelled", "expired"].includes(normalized)) {
    return "failed"
  }

  return "pending"
}

export function AdminPaymentsView() {
  const [payments, setPayments] = useState<AdminPayment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<PaymentFilter>("all")
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    async function run() {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch("/api/admin/payments", {
          cache: "no-store",
        })
        const payload: unknown = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            payload &&
              typeof payload === "object" &&
              typeof (payload as { message?: unknown }).message === "string"
              ? (payload as { message: string }).message
              : "Could not load payments"
          )
        }

        const list =
          payload &&
          typeof payload === "object" &&
          Array.isArray((payload as { payments?: unknown }).payments)
            ? ((payload as { payments: AdminPayment[] }).payments ?? [])
            : []

        if (active) setPayments(list)
      } catch (loadError) {
        if (!active) return

        console.error("Failed to load admin payments:", loadError)
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load payments"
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

  const stats = useMemo(() => {
    const paid = payments.filter(
      (payment) => paymentBucket(payment.paymentStatus) === "paid"
    )
    const pending = payments.filter(
      (payment) => paymentBucket(payment.paymentStatus) === "pending"
    )
    const failed = payments.filter(
      (payment) => paymentBucket(payment.paymentStatus) === "failed"
    )
    const revenue = paid.reduce(
      (sum, payment) => sum + (payment.amount ?? 0),
      0
    )
    const currency = paid[0]?.currency ?? "USD"
    const customers = new Set(
      payments.map((payment) => payment.email).filter((email) => email !== "—")
    )

    return [
      {
        label: "Total revenue",
        value: formatMoney(revenue, currency),
        hint: `${paid.length} successful ${paid.length === 1 ? "charge" : "charges"}`,
        icon: DollarSign,
        accent: "rgba(52,211,153,0.45)",
      },
      {
        label: "Payments",
        value: payments.length,
        hint: "all recorded transactions",
        icon: Receipt,
        accent: "rgba(124,101,255,0.55)",
      },
      {
        label: "Customers",
        value: customers.size,
        hint: `${failed.length} failed · ${pending.length} pending`,
        icon: Users,
        accent: "rgba(56,189,248,0.5)",
      },
      {
        label: "Paid rate",
        value:
          payments.length === 0
            ? "—"
            : `${Math.round((paid.length / payments.length) * 100)}%`,
        hint: "of all checkout attempts",
        icon: Wallet,
        accent: "rgba(251,191,36,0.5)",
      },
    ]
  }, [payments])

  const filteredPayments = useMemo(() => {
    const term = search.trim().toLowerCase()

    return payments.filter((payment) => {
      if (
        statusFilter !== "all" &&
        paymentBucket(payment.paymentStatus) !== statusFilter
      ) {
        return false
      }

      if (!term) return true

      return [
        payment.customerName,
        payment.email,
        payment.plan,
        payment.paymentIntent,
        payment.sessionId,
      ].some((value) => value.toLowerCase().includes(term))
    })
  }, [payments, search, statusFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPayments.length / PAGE_SIZE)
  )
  const currentPage = Math.min(page, totalPages)
  const visiblePayments = filteredPayments.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  const hasFilters = search.trim().length > 0 || statusFilter !== "all"

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pt-6">
        <AdminHero
          badge="Payments"
          title={
            <>
              Every payment,{" "}
              <span className="bg-gradient-to-r from-[#C3BCFF] via-[#8B7BFF] to-[#38BDF8] bg-clip-text text-transparent">
                in one ledger
              </span>
              .
            </>
          }
          description="Follow every Stripe checkout, see who paid for which plan, and spot failed or pending charges before they become support tickets."
        >
          <Link
            href="/dashboard/admin"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            <LayoutDashboard className="size-3.5" aria-hidden="true" />
            Dashboard
          </Link>

          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Refresh
          </button>
        </AdminHero>

        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatCard
              key={stat.label}
              icon={stat.icon}
              label={stat.label}
              value={stat.value}
              hint={stat.hint}
              accent={stat.accent}
            />
          ))}
        </div>

        {/* Toolbar */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search customers, plans, references..."
              aria-label="Search payments"
              className="h-10 border-white/10 bg-[#111118] pl-9 text-sm text-white placeholder:text-zinc-500 focus-visible:border-[#7C65FF]/60 focus-visible:ring-[#7C65FF]/20"
            />
          </div>

          <div className="w-full sm:w-44">
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter((value ?? "all") as PaymentFilter)
                setPage(1)
              }}
            >
              <SelectTrigger
                className="h-10 w-full border-white/10 bg-[#111118] text-xs text-white"
                aria-label="Filter by payment status"
              >
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent className={selectContentClass}>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Payments list */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]">
          {loading ? (
            <LoadingPanel label="Loading payment history..." />
          ) : error ? (
            <ErrorPanel
              title="Could not load payments"
              message={error}
              onRetry={() => setRefreshKey((key) => key + 1)}
            />
          ) : visiblePayments.length === 0 ? (
            <EmptyPanel
              icon={CreditCard}
              title={hasFilters ? "No matching payments" : "No payments yet"}
              message={
                hasFilters
                  ? "Try clearing your search or changing the status filter."
                  : "Stripe transactions will appear here as soon as users upgrade."
              }
            >
              {hasFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("")
                    setStatusFilter("all")
                    setPage(1)
                  }}
                  className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:text-white"
                >
                  Reset filters
                </button>
              ) : null}
            </EmptyPanel>
          ) : (
            <>
              {/* Desktop table */}
              <div className="dark-scrollbar hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[900px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.07] bg-white/[0.02]">
                      {[
                        "Date",
                        "Customer",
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
                    {visiblePayments.map((payment) => (
                      <tr
                        key={payment.id}
                        className="border-b border-white/[0.05] transition last:border-0 hover:bg-white/[0.02]"
                      >
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap text-zinc-400">
                          {formatDate(payment.date)}
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className={`flex size-8 shrink-0 items-center justify-center rounded-lg border text-[11px] font-semibold ${avatarClass(
                                payment.customerName
                              )}`}
                            >
                              {payment.customerName.charAt(0).toUpperCase() ||
                                "P"}
                            </span>

                            <div className="min-w-0">
                              <p className="max-w-[190px] truncate text-xs font-medium text-zinc-200">
                                {payment.customerName}
                              </p>
                              <p className="mt-0.5 max-w-[190px] truncate text-[10px] text-zinc-500">
                                {payment.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="text-xs whitespace-nowrap text-zinc-200">
                            {payment.plan}
                          </p>
                          <p className="mt-0.5 text-[10px] text-zinc-500">
                            {payment.role
                              ? payment.role.charAt(0).toUpperCase() +
                                payment.role.slice(1)
                              : "Guest"}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 text-xs font-semibold whitespace-nowrap text-white">
                          {formatMoney(payment.amount, payment.currency)}
                        </td>

                        <td className="px-4 py-3.5">
                          <PaymentStatusBadge
                            status={payment.paymentStatus}
                          />
                        </td>

                        <td className="px-4 py-3.5">
                          <code
                            title={payment.paymentIntent || payment.sessionId}
                            className="block max-w-[190px] truncate font-mono text-[10px] text-zinc-500"
                          >
                            {shortId(
                              payment.paymentIntent || payment.sessionId
                            )}
                          </code>
                          <code
                            title={payment.sessionId}
                            className="mt-0.5 block max-w-[190px] truncate font-mono text-[10px] text-zinc-600"
                          >
                            {shortId(payment.sessionId)}
                          </code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <ul className="divide-y divide-white/[0.06] lg:hidden">
                {visiblePayments.map((payment) => (
                  <li key={payment.id} className="p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`flex size-9 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold ${avatarClass(
                            payment.customerName
                          )}`}
                        >
                          {payment.customerName.charAt(0).toUpperCase() || "P"}
                        </span>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {payment.customerName}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                            {payment.email}
                          </p>
                        </div>
                      </div>

                      <PaymentStatusBadge status={payment.paymentStatus} />
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3">
                      <div>
                        <p className="text-[10px] tracking-[0.1em] text-zinc-500 uppercase">
                          Plan
                        </p>
                        <p className="mt-1 text-xs text-zinc-200">
                          {payment.plan}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] tracking-[0.1em] text-zinc-500 uppercase">
                          Amount
                        </p>
                        <p className="mt-1 text-xs font-semibold text-white">
                          {formatMoney(payment.amount, payment.currency)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] tracking-[0.1em] text-zinc-500 uppercase">
                          Date
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                          {formatDate(payment.date)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] tracking-[0.1em] text-zinc-500 uppercase">
                          Reference
                        </p>
                        <code
                          title={payment.paymentIntent || payment.sessionId}
                          className="mt-1 block truncate font-mono text-[10px] text-zinc-500"
                        >
                          {shortId(
                            payment.paymentIntent || payment.sessionId,
                            14
                          )}
                        </code>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <TablePagination
                page={currentPage}
                pageSize={PAGE_SIZE}
                total={filteredPayments.length}
                itemLabel="payment"
                onPageChange={setPage}
              />
            </>
          )}
        </div>

        <p className="mt-4 text-[10px] leading-5 text-zinc-600">
          Amounts and customer details are read from Stripe and cached for this
          session. Card data is never stored on Hireloop.
        </p>
      </div>
    </div>
  )
}
