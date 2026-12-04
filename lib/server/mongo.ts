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

const mongoUrl = process.env.MONGODB_URL

if (!mongoUrl) {
  throw new Error("MONGODB_URL is required")
}

const globalForMongo = globalThis as typeof globalThis & {
  __hireloopAdminMongo?: MongoClient
}

const client = globalForMongo.__hireloopAdminMongo ?? new MongoClient(mongoUrl)

globalForMongo.__hireloopAdminMongo = client

export async function getDb(): Promise<Db> {
  await client.connect()

  return client.db("hireloopdb")
}
