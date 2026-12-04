import type { Metadata } from "next"

import { requireRole } from "@/lib/core/server"

import { AdminPaymentsView } from "./_components/admin-payments-view"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Payments · Admin · Hireloop",
  description:
    "Every Stripe payment, customer, plan, and status in one admin ledger.",
}

export default async function AdminPaymentsPage() {
  await requireRole("admin")

  return <AdminPaymentsView />
}
