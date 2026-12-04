import "server-only"

import { getSession } from "@/lib/core/server"

/** An error that can be returned to the browser as-is. */
export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

/**
 * Verifies the Better Auth session inside a route handler.
 *
 * The admin role is read from the session in MongoDB, never from the request
 * body, so a seeker or recruiter cannot call the admin API by guessing a URL.
 */
export async function requireAdminApi() {
  const session = await getSession()

  if (!session?.user?.id) {
    throw new ApiError(401, "Please sign in to continue")
  }

  if (session.user.role !== "admin") {
    throw new ApiError(403, "Only admins can access this resource")
  }

  return session
}

/** Converts thrown errors into a JSON response for route handlers. */
export function apiErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return Response.json({ message: error.message }, { status: error.status })
  }

  console.error("Admin API error:", error)

  return Response.json(
    { message: "Something went wrong. Please try again." },
    { status: 500 }
  )
}
