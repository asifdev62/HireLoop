import { NextResponse } from "next/server"

import { apiErrorResponse, requireAdminApi } from "@/lib/server/admin-auth"
import { getAdminOverview } from "@/lib/server/admin-data"

export const dynamic = "force-dynamic"

/** Platform-wide counters and recent activity for the admin dashboard. */
export async function GET() {
  try {
    await requireAdminApi()

    return NextResponse.json(await getAdminOverview())
  } catch (error) {
    return apiErrorResponse(error)
  }
}
