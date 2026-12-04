import { NextResponse } from "next/server"

import type { ModerationStatus } from "@/lib/admin-types"
import { MODERATION_STATUSES } from "@/lib/admin-types"
import { apiErrorResponse, requireAdminApi } from "@/lib/server/admin-auth"
import { setJobApproval } from "@/lib/server/admin-data"

export const dynamic = "force-dynamic"

type RouteParams = {
  params: Promise<{ id: string }>
}

/** Approve, reject, or send a job back to the pending review queue. */
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await requireAdminApi()
    const { id } = await params

    const body: unknown = await request.json().catch(() => null)
    const approvalStatus =
      body && typeof body === "object"
        ? (body as { approvalStatus?: unknown }).approvalStatus
        : null

    if (
      typeof approvalStatus !== "string" ||
      !MODERATION_STATUSES.includes(approvalStatus as ModerationStatus)
    ) {
      return NextResponse.json(
        { message: "Choose approved, pending, or rejected" },
        { status: 400 }
      )
    }

    const job = await setJobApproval(
      id,
      approvalStatus as ModerationStatus,
      session.user.id
    )

    return NextResponse.json({ job })
  } catch (error) {
    return apiErrorResponse(error)
  }
}
