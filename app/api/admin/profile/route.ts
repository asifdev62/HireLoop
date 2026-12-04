import { NextResponse } from "next/server"

import { apiErrorResponse, requireAdminApi } from "@/lib/server/admin-auth"
import { getAdminProfile, updateAdminProfile } from "@/lib/server/admin-data"

export const dynamic = "force-dynamic"

/** The signed-in admin's profile and platform stats. */
export async function GET() {
  try {
    const session = await requireAdminApi()

    return NextResponse.json(await getAdminProfile(session.user.id))
  } catch (error) {
    return apiErrorResponse(error)
  }
}

/** Saves the signed-in admin's own profile fields. */
export async function PATCH(request: Request) {
  try {
    const session = await requireAdminApi()
    const body: unknown = await request.json().catch(() => null)
    const profile = await updateAdminProfile(session.user.id, body)

    return NextResponse.json({ profile })
  } catch (error) {
    return apiErrorResponse(error)
  }
}
