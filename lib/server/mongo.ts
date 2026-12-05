import "server-only"

import { MongoClient, type Db } from "mongodb"

/**
 * Shared MongoDB connection for the admin API.
 *
 * Better Auth already opens its own client for the `user`/`session` collections.
 * This module is only used by server-side route handlers, and the client is
 * cached on `globalThis` so Next.js hot reloads do not open a new pool each
 * time.
 */

const globalForMongo = globalThis as typeof globalThis & {
  __hireloopAdminMongo?: MongoClient
}

/**
 * Reads the connection URL when a query actually runs, not at import time.
 *
 * `next build` imports every route module to collect page data, and a
 * deployment build does not always expose runtime secrets to that step -
 * throwing at import time turned a missing variable into a failed build.
 */
function getClient() {
  const mongoUrl = process.env.MONGODB_URL

  if (!mongoUrl) {
    throw new Error("MONGODB_URL is required")
  }

  globalForMongo.__hireloopAdminMongo ??= new MongoClient(mongoUrl)

  return globalForMongo.__hireloopAdminMongo
}

export async function getDb(): Promise<Db> {
  const client = getClient()

  await client.connect()

  return client.db("hireloopdb")
}
