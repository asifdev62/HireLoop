import { toNextJsHandler } from "better-auth/next-js"

import { getAuth } from "@/lib/auth"

/**
 * The handler is built on the first auth request, not at module import: the
 * `next build` page-data step imports this route, and the auth instance cannot
 * be created without runtime secrets (MongoDB URL, auth secret).
 */
let handlers: ReturnType<typeof toNextJsHandler> | null = null

function getHandlers() {
  handlers ??= toNextJsHandler(getAuth())

  return handlers
}

export const GET = (request: Request) => getHandlers().GET(request)
export const POST = (request: Request) => getHandlers().POST(request)
