import { NextResponse } from "next/server"

import { apiErrorResponse, requireAdminApi } from "@/lib/server/admin-auth"
import { getAdminPayments } from "@/lib/server/admin-data"

export const dynamic = "force-dynamic"

/** Every Stripe payment recorded on the platform. */
export async function GET() {
  try {
    await requireAdminApi()

    return NextResponse.json({ payments: await getAdminPayments() })
  } catch (error) {
    return apiErrorResponse(error)
  }
}
