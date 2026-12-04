import { NextResponse } from "next/server"

import { apiErrorResponse, requireAdminApi } from "@/lib/server/admin-auth"
import { getAdminJobs } from "@/lib/server/admin-data"

export const dynamic = "force-dynamic"

/** Every job on the platform with its moderation status. */
export async function GET() {
  try {
    await requireAdminApi()

    return NextResponse.json({ jobs: await getAdminJobs() })
  } catch (error) {
    return apiErrorResponse(error)
  }
}
