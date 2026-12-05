import "server-only"

import { ObjectId, type Document, type Filter } from "mongodb"

import type {
  AdminJob,
  AdminOverview,
  AdminPayment,
  AdminProfilePayload,
  AdminUser,
  DashboardRole,
  ModerationStatus,
} from "@/lib/admin-types"
import { MODERATION_STATUSES } from "@/lib/admin-types"
import { readProfile, sanitizeProfile } from "@/lib/profile"
import { getStripe } from "@/lib/stripe"

import { ApiError } from "./admin-auth"
import { getDb } from "./mongo"

/**
 * MongoDB data access for the admin pages.
 *
 * The public job/payment endpoints of the Express API are not used here:
 * moderation and platform-wide reporting need fields (approval status, every
 * payment, every user) that the student/recruiter endpoints deliberately hide.
 */

type RawUser = {
  _id: unknown
  name?: unknown
  email?: unknown
  role?: unknown
  premium?: unknown
  createdAt?: unknown
}

type RawDocument = Record<string, unknown>

function readString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback
}

/**
 * Some records use an ObjectId `_id`, while seeded documents can use a string.
 * The helper matches both forms without assuming one storage format.
 */
function idFilter(id: string): Filter<Document> {
  if (ObjectId.isValid(id)) {
    return {
      $or: [{ _id: id }, { _id: new ObjectId(id) }],
    } as Filter<Document>
  }

  return { _id: id } as unknown as Filter<Document>
}

function readNumber(value: unknown, fallback = 0) {
  const number = Number(value)

  return Number.isFinite(number) ? number : fallback
}

function stringId(value: unknown) {
  if (typeof value === "string") return value
  if (value instanceof ObjectId) return value.toHexString()

  if (value && typeof value === "object" && "toString" in value) {
    const text = String(value)

    return text === "[object Object]" ? "" : text
  }

  return ""
}

function readDate(value: unknown): string | null {
  if (!value) return null

  const date = value instanceof Date ? value : new Date(value as string | number)

  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/** MongoDB ObjectIds embed their creation time; seeded jobs only have `_id`. */
function idTimestamp(id: string) {
  if (!/^[a-f0-9]{24}$/i.test(id)) return null

  const seconds = Number.parseInt(id.slice(0, 8), 16)

  return Number.isFinite(seconds) ? new Date(seconds * 1000).toISOString() : null
}

function jobCreatedAt(doc: RawDocument) {
  return readDate(doc.createdAt) ?? idTimestamp(stringId(doc._id))
}

function normalizeRole(value: unknown): DashboardRole {
  return value === "recruiter" || value === "admin" ? value : "seeker"
}

function normalizeApproval(
  doc: RawDocument,
  recruiterId: string | null
): ModerationStatus {
  const raw = readString(doc.approvalStatus)

  if (MODERATION_STATUSES.includes(raw as ModerationStatus)) {
    return raw as ModerationStatus
  }

  // Seeded/platform jobs are already live. Jobs submitted by a recruiter start
  // in the review queue until an admin makes a decision.
  return recruiterId ? "pending" : "approved"
}

function toAdminUser(doc: RawUser): AdminUser {
  const email = readString(doc.email)
  const name = readString(doc.name).trim() || email.split("@")[0] || "Unnamed user"

  return {
    id: stringId(doc._id),
    name,
    email,
    role: normalizeRole(doc.role),
    premium: doc.premium === true,
    createdAt: readDate(doc.createdAt) ?? new Date(0).toISOString(),
  }
}

function toAdminJob(
  doc: RawDocument,
  users: Map<string, RawUser>
): AdminJob {
  const id = stringId(doc._id)
  const recruiterId = readString(doc.recruiterId) || null
  const recruiter = recruiterId ? users.get(recruiterId) : undefined
  const createdAt = jobCreatedAt(doc)

  return {
    id,
    title: readString(doc.title, "Untitled role"),
    companyName: readString(doc.companyName, "Unknown company"),
    category: readString(doc.category, "Other"),
    department: readString(doc.department) || readString(doc.category, "General"),
    location: readString(doc.location, "Not specified"),
    jobType: readString(doc.jobType, "Full-time"),
    isRemote: doc.isRemote === true,
    minSalary: readNumber(doc.minSalary),
    maxSalary: readNumber(doc.maxSalary),
    salaryFrequency: readString(doc.salaryFrequency, "per month"),
    deadline: readString(doc.deadline),
    applicants: readNumber(doc.applicants),
    responsibilities: readString(doc.responsibilities),
    qualifications: readString(doc.qualifications),
    status: readString(doc.status, "Active"),
    approvalStatus: normalizeApproval(doc, recruiterId),
    recruiterId,
    recruiterName: recruiter
      ? readString(recruiter.name).trim() ||
        readString(recruiter.email).split("@")[0] ||
        null
      : null,
    recruiterEmail: recruiter ? readString(recruiter.email) || null : null,
    createdAt,
    postedAgo: readString(doc.postedAgo) || null,
  }
}

async function loadUsers() {
  const db = await getDb()
  const users = (await db
    .collection("user")
    .find({})
    .project({
      name: 1,
      email: 1,
      role: 1,
      premium: 1,
      createdAt: 1,
    })
    .toArray()) as unknown as RawUser[]

  return users
}

function userMapOf(users: RawUser[]) {
  return new Map(users.map((user) => [stringId(user._id), user]))
}

// ---------------------------------------------------------------------------
// Stripe enrichment
// ---------------------------------------------------------------------------

type StripeInfo = {
  amount: number | null
  currency: string
  email: string
  name: string
}

const stripeCache = new Map<string, StripeInfo | null>()
const stripePending = new Map<string, Promise<StripeInfo | null>>()

/**
 * Payments in MongoDB only store the checkout session id. Stripe has the
 * amount, currency, and customer details, so read them once per session id and
 * cache the result. Any failure falls back to the database values.
 */
async function readStripeInfo(sessionId: string): Promise<StripeInfo | null> {
  if (!sessionId || !process.env.STRIPE_SECRET_KEY) return null
  if (stripeCache.has(sessionId)) return stripeCache.get(sessionId) ?? null

  const inFlight = stripePending.get(sessionId)

  if (inFlight) return inFlight

  const request = (async () => {
    try {
      const session = await Promise.race([
        getStripe().checkout.sessions.retrieve(sessionId),
        new Promise<never>((_, reject) => {
          const timer = setTimeout(
            () => reject(new Error("Stripe timeout")),
            5000
          ) as unknown as { unref?: () => void }

          timer.unref?.()
        }),
      ])

      const info: StripeInfo = {
        amount:
          typeof session.amount_total === "number"
            ? session.amount_total / 100
            : null,
        currency: (session.currency ?? "usd").toUpperCase(),
        email: session.customer_details?.email ?? session.customer_email ?? "",
        name: session.customer_details?.name ?? "",
      }

      stripeCache.set(sessionId, info)

      return info
    } catch {
      stripeCache.set(sessionId, null)

      return null
    } finally {
      stripePending.delete(sessionId)
    }
  })()

  stripePending.set(sessionId, request)

  return request
}

async function toAdminPayment(
  doc: RawDocument,
  users: Map<string, RawUser>
): Promise<AdminPayment> {
  const id = stringId(doc._id)
  const sessionId = readString(doc.sessionId)
  const userId = readString(doc.userId) || null
  const user = userId ? users.get(userId) : undefined
  const role = user ? normalizeRole(user.role) : null
  const info = await readStripeInfo(sessionId)

  const fallbackAmount =
    role === "recruiter" ? 50 : role === "seeker" ? 20 : null

  const paymentStatus = readString(
    doc.payment_status,
    readString(doc.status, "pending")
  ).toLowerCase()

  const plan =
    role === "recruiter"
      ? "Recruiter Pro"
      : role === "seeker"
        ? "Student Pro"
        : "Hireloop Pro"

  return {
    id,
    sessionId,
    paymentIntent: readString(doc.payment_intent),
    status: readString(doc.status, paymentStatus),
    paymentStatus,
    plan,
    amount: info?.amount ?? fallbackAmount,
    currency: info?.currency ?? "USD",
    date: readDate(doc.payment_date) ?? readDate(doc.createdAt),
    email:
      info?.email || readString(doc.customer_email) || readString(user?.email) || "—",
    customerName:
      info?.name ||
      readString(user?.name).trim() ||
      (role ? `${role.charAt(0).toUpperCase()}${role.slice(1)} account` : "Guest checkout"),
    userId,
    role,
  }
}

// ---------------------------------------------------------------------------
// Public data functions used by the route handlers
// ---------------------------------------------------------------------------

export async function getAdminJobs(): Promise<AdminJob[]> {
  const db = await getDb()
  const [docs, users] = await Promise.all([
    db.collection("jobs").find({}).toArray(),
    loadUsers(),
  ])
  const usersById = userMapOf(users)

  return (docs as unknown as RawDocument[])
    .map((doc) => toAdminJob(doc, usersById))
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
}

export async function setJobApproval(
  jobId: string,
  approvalStatus: ModerationStatus,
  reviewerId: string
) {
  if (!/^[a-f0-9]{24}$/i.test(jobId)) {
    throw new ApiError(400, "Invalid job id")
  }

  if (!MODERATION_STATUSES.includes(approvalStatus)) {
    throw new ApiError(400, "Invalid moderation status")
  }

  const db = await getDb()
  const jobs = db.collection("jobs")
  const update = {
    $set: {
      approvalStatus,
      reviewedAt: new Date().toISOString(),
      reviewedBy: reviewerId,
    },
  }

  let result = await jobs.updateOne(idFilter(jobId), update)

  if (result.matchedCount === 0) {
    try {
      result = await jobs.updateOne({ _id: new ObjectId(jobId) }, update)
    } catch {
      // The id is a valid 24-char hex string but not an ObjectId; keep the
      // "not found" response below.
    }
  }

  if (result.matchedCount === 0) {
    throw new ApiError(404, "Job not found")
  }

  return { id: jobId, approvalStatus }
}

export async function getAdminPayments(): Promise<AdminPayment[]> {
  const db = await getDb()
  const [docs, users] = await Promise.all([
    db.collection("payments").find({}).sort({ payment_date: -1 }).toArray(),
    loadUsers(),
  ])
  const usersById = userMapOf(users)

  const payments = await Promise.all(
    (docs as unknown as RawDocument[]).map((doc) =>
      toAdminPayment(doc, usersById)
    )
  )

  return payments.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const db = await getDb()

  const [users, jobDocs, paymentDocs, applicationRows] = await Promise.all([
    loadUsers(),
    db.collection("jobs").find({}).toArray(),
    db.collection("payments").find({}).sort({ payment_date: -1 }).toArray(),
    db
      .collection("applications")
      .aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ])
      .toArray(),
  ])

  const usersById = userMapOf(users)
  const jobs = (jobDocs as unknown as RawDocument[]).map((doc) =>
    toAdminJob(doc, usersById)
  )
  const payments = await Promise.all(
    (paymentDocs as unknown as RawDocument[]).map((doc) =>
      toAdminPayment(doc, usersById)
    )
  )

  const seekers = users.filter((user) => normalizeRole(user.role) === "seeker")
  const recruiters = users.filter(
    (user) => normalizeRole(user.role) === "recruiter"
  )
  const admins = users.filter((user) => normalizeRole(user.role) === "admin")

  const pendingJobs = jobs.filter(
    (job) => job.approvalStatus === "pending"
  ).length
  const approvedJobs = jobs.filter(
    (job) => job.approvalStatus === "approved"
  ).length
  const rejectedJobs = jobs.filter(
    (job) => job.approvalStatus === "rejected"
  ).length

  const paidPayments = payments.filter(
    (payment) => payment.paymentStatus === "paid"
  )
  const revenue = paidPayments.reduce(
    (sum, payment) => sum + (payment.amount ?? 0),
    0
  )
  const currency = paidPayments[0]?.currency ?? "USD"

  const pipeline = new Map<string, number>()

  for (const row of applicationRows as unknown as {
    _id?: unknown
    count?: unknown
  }[]) {
    pipeline.set(readString(row._id, "Unknown"), readNumber(row.count))
  }

  const applications = Array.from(pipeline.values()).reduce(
    (sum, count) => sum + count,
    0
  )

  const companyCounts = new Map<string, number>()

  for (const job of jobs) {
    companyCounts.set(job.companyName, (companyCounts.get(job.companyName) ?? 0) + 1)
  }

  const recentUsers = [...users]
    .sort((a, b) =>
      (readDate(b.createdAt) ?? "").localeCompare(readDate(a.createdAt) ?? "")
    )
    .slice(0, 5)
    .map(toAdminUser)

  return {
    totals: {
      users: users.length,
      seekers: seekers.length,
      recruiters: recruiters.length,
      admins: admins.length,
      premiumUsers: users.filter((user) => user.premium === true).length,
      jobs: jobs.length,
      approvedJobs,
      pendingJobs,
      rejectedJobs,
      applications,
      payments: payments.length,
      paidPayments: paidPayments.length,
      revenue,
      currency,
    },
    roleBreakdown: [
      { role: "seeker", count: seekers.length },
      { role: "recruiter", count: recruiters.length },
      { role: "admin", count: admins.length },
    ],
    applicationPipeline: Array.from(pipeline.entries())
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count),
    pendingJobs: jobs
      .filter((job) => job.approvalStatus === "pending")
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
      .slice(0, 5),
    recentJobs: jobs
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
      .slice(0, 5),
    recentPayments: payments
      .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
      .slice(0, 5),
    recentUsers,
    topCompanies: Array.from(companyCounts.entries())
      .map(([name, count]) => ({ name, jobs: count }))
      .sort((a, b) => b.jobs - a.jobs)
      .slice(0, 5),
    generatedAt: new Date().toISOString(),
  }
}

export async function getAdminProfile(
  userId: string
): Promise<AdminProfilePayload> {
  const db = await getDb()
  const user = (await db
    .collection("user")
    .findOne(idFilter(userId))) as unknown as RawDocument | null

  if (!user) {
    throw new ApiError(404, "Profile not found")
  }

  const [usersCount, jobsCount, paymentsCount] = await Promise.all([
    db.collection("user").countDocuments(),
    db.collection("jobs").countDocuments(),
    db.collection("payments").countDocuments(),
  ])

  const createdAt = readDate(user.createdAt)
  const memberSince = createdAt
    ? new Date(createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "—"

  return {
    profile: readProfile(user),
    email: readString(user.email),
    role: normalizeRole(user.role),
    memberSince,
    premium: user.premium === true,
    stats: {
      users: usersCount,
      jobs: jobsCount,
      payments: paymentsCount,
    },
  }
}

export async function updateAdminProfile(userId: string, input: unknown) {
  const profile = sanitizeProfile(input)

  if (profile.name.trim().length < 2) {
    throw new ApiError(400, "Please enter your full name")
  }

  const db = await getDb()
  const result = await db.collection("user").updateOne(
    idFilter(userId),
    {
      $set: {
        ...profile,
        updatedAt: new Date().toISOString(),
      },
    }
  )

  if (result.matchedCount === 0) {
    throw new ApiError(404, "Profile not found")
  }

  return profile
}
