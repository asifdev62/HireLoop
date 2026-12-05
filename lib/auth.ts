import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { admin } from "better-auth/plugins"

// `.env` values can pick up trailing whitespace; a stray space here makes
// every Origin check fail with INVALID_ORIGIN.
const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").trim()

/**
 * Better Auth compares the request Origin byte-for-byte against
 * `trustedOrigins`. `localhost` and `127.0.0.1` (and `[::1]`) all reach the
 * same dev server, so a session started at one of them is rejected at another.
 * Adding the aliases only in development keeps production strict.
 */
function devLoopbackOrigins(url: string) {
  if (process.env.NODE_ENV === "production") return []

  try {
    const { protocol, port } = new URL(url)

    return ["localhost", "127.0.0.1", "[::1]"].map(
      (host) => `${protocol}//${host}${port ? `:${port}` : ""}`
    )
  } catch {
    return []
  }
}

/** Extra origins (LAN IP, tunnel, preview URL) from a comma-separated env var. */
const extraTrustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

/**
 * Public roles a user may pick for themselves at sign-up.
 * "admin" is deliberately missing: an account can only become an admin
 * through an existing admin (or directly in the database).
 */
const SELF_ASSIGNABLE_ROLES = ["seeker", "recruiter"] as const

function sanitizeRequestedRole(value: unknown) {
  const requested = Array.isArray(value) ? value[0] : value

  return SELF_ASSIGNABLE_ROLES.includes(
    requested as (typeof SELF_ASSIGNABLE_ROLES)[number]
  )
    ? (requested as (typeof SELF_ASSIGNABLE_ROLES)[number])
    : "seeker"
}

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

/**
 * Builds the Better Auth instance from the current environment.
 *
 * It is created on first use, not at import time: `next build` imports every
 * route module to collect page data, and a deployment build does not always
 * expose runtime secrets (MongoDB URL, auth secret) to that step. Throwing at
 * import time turned a missing variable into "Failed to collect page data".
 */
function createAuth() {
  const mongoUrl = process.env.MONGODB_URL
  const secret = process.env.BETTER_AUTH_SECRET

  if (!mongoUrl) {
    throw new Error("MONGODB_URL is required")
  }

  if (!secret) {
    throw new Error("BETTER_AUTH_SECRET is required")
  }

  const client = new MongoClient(mongoUrl)
  const db = client.db("hireloopdb")

  return betterAuth({
    baseURL,
    secret,
    database: mongodbAdapter(db, {
      client,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
    },
    account: {
      accountLinking: {
        enabled: true,
        // Google has already verified ownership of its addresses, so a Google
        // sign-in that matches an existing email/password account belongs to the
        // same person. Without this Better Auth refuses the sign-in with
        // `account_not_linked` instead of attaching Google to that account.
        trustedProviders: ["google"],
        // Email/password sign-ups here never verify their address (no mail
        // sender is configured), so the default requirement of a verified local
        // email rejects every existing account. This is the option's intended
        // escape hatch; it is deprecated upstream and the gate becomes
        // unconditional in a future Better Auth minor — revisit when email
        // verification is wired up.
        requireLocalEmailVerified: false,
        // Keep the existing role/identity but refresh name and avatar from the
        // Google profile when the provider is linked.
        updateUserInfoOnLink: true,
      },
    },
    session: {
      // 7 days, refreshed at most once per day.
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      // Profile fields (name, photo, role) are written straight into the user
      // record by the Express API, which Better Auth never sees. A cached
      // session copy would keep serving the old avatar and role for days, so
      // every session read goes to MongoDB instead.
      cookieCache: { enabled: false },
    },
    advanced: {
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "lax",
        // Derived from the URL the app is actually served from. Keying this off
        // NODE_ENV broke `npm start` over plain http: browsers drop a Secure
        // cookie on a non-loopback http origin, so sign-in "succeeded" and the
        // session was never stored.
        secure: baseURL.startsWith("https://"),
        path: "/",
      },
      // Only trust proxy headers when the deployment explicitly opts in.
      trustedProxyHeaders: process.env.TRUST_PROXY === "1",
    },
    trustedOrigins: Array.from(
      new Set([baseURL, ...devLoopbackOrigins(baseURL), ...extraTrustedOrigins])
    ),
    rateLimit: {
      enabled: true,
      window: 60,
      max: 30,
      customRules: {
        "/sign-in/email": { window: 60, max: 8 },
        "/sign-up/email": { window: 60, max: 5 },
        "/forget-password": { window: 60, max: 3 },
        "/reset-password": { window: 60, max: 5 },
      },
    },
    user: {
      additionalFields: {
        // The admin plugin owns the real `role` field and marks it `input: false`,
        // so it can never be sent by a client. Sign-up therefore posts this
        // separate field, which the create hook below converts into `role`.
        requestedRole: {
          type: "string",
          required: false,
          input: true,
          // Never expose it in user/session responses.
          returned: false,
        },
        // Student/seeker profile. These are ordinary profile fields, not
        // permissions. `input: false` keeps them off the generic Better Auth
        // update endpoint so every write goes through the validated
        // PATCH /users/me/profile route in the Express API.
        headline: { type: "string", required: false, input: false },
        phone: { type: "string", required: false, input: false },
        location: { type: "string", required: false, input: false },
        bio: { type: "string", required: false, input: false },
        skills: { type: "string", required: false, input: false },
        portfolioUrl: { type: "string", required: false, input: false },
        linkedinUrl: { type: "string", required: false, input: false },
        githubUrl: { type: "string", required: false, input: false },
        resumeUrl: { type: "string", required: false, input: false },
        companyName: { type: "string", required: false, input: false },
        companyWebsite: { type: "string", required: false, input: false },
        companySize: { type: "string", required: false, input: false },
        industry: { type: "string", required: false, input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user, context) => {
            const data = { ...(user as Record<string, unknown>) }

            // Only the admin-only endpoint may pick an arbitrary role. Every
            // other path (sign-up, OAuth callback, ...) is forced to a public role.
            if (context?.path === "/admin/create-user") {
              return { data }
            }

            data.role = sanitizeRequestedRole(data.requestedRole)
            // Store the sanitized value, not whatever the client asked for.
            data.requestedRole = data.role

            return { data }
          },
        },
        update: {
          before: async (user, context) => {
            // The admin plugin checks permissions before it reaches this hook,
            // so only those two endpoints may change a role.
            const path = context?.path ?? ""

            if (path === "/admin/set-role" || path === "/admin/update-user") {
              return { data: user }
            }

            // Every other update (including the client-facing update-user
            // endpoint) must not be able to change the role.
            const rest = { ...(user as Record<string, unknown>) }
            delete rest.role

            return { data: rest }
          },
        },
      },
    },
    ...(googleClientId && googleClientSecret
      ? {
          socialProviders: {
            google: {
              clientId: googleClientId,
              clientSecret: googleClientSecret,
            },
          },
        }
      : {}),
    plugins: [
      admin({
        defaultRole: "seeker",
        adminRoles: ["admin"],
      }),
    ],
  })
}

export type Auth = ReturnType<typeof createAuth>

let cachedAuth: Auth | null = null

/** The Better Auth instance, created once per server process. */
export function getAuth(): Auth {
  cachedAuth ??= createAuth()

  return cachedAuth
}
