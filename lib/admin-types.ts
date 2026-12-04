import type { SeekerProfile } from "./profile"

/**
 * Client-safe types and constants for the admin dashboard.
 *
 * The data itself is fetched from `/api/admin/*`; nothing here imports the
 * database, so these types can be used by both server and client components.
 */

export type DashboardRole = "seeker" | "recruiter" | "admin"

export type ModerationStatus = "pending" | "approved" | "rejected"

export const MODERATION_STATUSES = [
  "pending",
  "approved",
  "rejected",
] as const satisfies readonly ModerationStatus[]

export const MODERATION_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
] as const

export const MODERATION_LABEL: Record<ModerationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
}

export const ROLE_LABEL: Record<DashboardRole, string> = {
  seeker: "Seeker",
  recruiter: "Recruiter",
  admin: "Admin",
}

export type AdminUser = {
  id: string
  name: string
  email: string
  role: DashboardRole
  premium: boolean
  createdAt: string
}

export type AdminJob = {
  id: string
  title: string
  companyName: string
  category: string
  department: string
  location: string
  jobType: string
  isRemote: boolean
  minSalary: number
  maxSalary: number
  salaryFrequency: string
  deadline: string
  applicants: number
  responsibilities: string
  qualifications: string
  /** Recruiter-facing status: Active or Expired. */
  status: string
  /** Admin moderation decision. */
  approvalStatus: ModerationStatus
  recruiterId: string | null
  recruiterName: string | null
  recruiterEmail: string | null
  createdAt: string | null
  postedAgo: string | null
}

export type AdminPayment = {
  id: string
  sessionId: string
  paymentIntent: string
  status: string
  paymentStatus: string
  plan: string
  /** Major units (for example 20 for $20.00). `null` when unknown. */
  amount: number | null
  currency: string
  date: string | null
  email: string
  customerName: string
  userId: string | null
  role: DashboardRole | null
}

export type AdminOverview = {
  totals: {
    users: number
    seekers: number
    recruiters: number
    admins: number
    premiumUsers: number
    jobs: number
    approvedJobs: number
    pendingJobs: number
    rejectedJobs: number
    applications: number
    payments: number
    paidPayments: number
    revenue: number
    currency: string
  }
  roleBreakdown: { role: DashboardRole; count: number }[]
  applicationPipeline: { status: string; count: number }[]
  pendingJobs: AdminJob[]
  recentJobs: AdminJob[]
  recentPayments: AdminPayment[]
  recentUsers: AdminUser[]
  topCompanies: { name: string; jobs: number }[]
  generatedAt: string
}

export type AdminProfileStats = {
  users: number
  jobs: number
  payments: number
}

export type AdminProfilePayload = {
  profile: SeekerProfile
  email: string
  role: DashboardRole
  memberSince: string
  premium: boolean
  stats: AdminProfileStats
}

export const ADMIN_PROFILE_CHECKLIST: {
  key: keyof SeekerProfile
  label: string
}[] = [
  { key: "image", label: "Profile photo" },
  { key: "headline", label: "Role or title" },
  { key: "location", label: "Location" },
  { key: "bio", label: "About you" },
  { key: "phone", label: "Contact number" },
  { key: "linkedinUrl", label: "LinkedIn" },
]
