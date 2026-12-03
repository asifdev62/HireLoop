/**
 * Student/seeker profile helpers.
 *
 * The values are stored as Better Auth `additionalFields` on the user record.
 * This file is client-safe (pure functions and types only); the network call
 * that saves them lives in `lib/actions/profile.ts`.
 */

export type SeekerProfile = {
  name: string
  image: string
  headline: string
  phone: string
  location: string
  bio: string
  skills: string
  portfolioUrl: string
  linkedinUrl: string
  githubUrl: string
  resumeUrl: string
  companyName: string
  companyWebsite: string
  companySize: string
  industry: string
}

export type UserProfile = SeekerProfile

export const EMPTY_PROFILE: SeekerProfile = {
  name: "",
  image: "",
  headline: "",
  phone: "",
  location: "",
  bio: "",
  skills: "",
  portfolioUrl: "",
  linkedinUrl: "",
  githubUrl: "",
  resumeUrl: "",
  companyName: "",
  companyWebsite: "",
  companySize: "",
  industry: "",
}

/** Upper bounds enforced by the server action, mirrored by the form. */
export const PROFILE_LIMITS = {
  name: 80,
  headline: 120,
  phone: 40,
  location: 120,
  bio: 1500,
  skills: 500,
  companyName: 120,
  companySize: 60,
  industry: 100,
  url: 2048,
  // Uploaded photos are resized in the browser before they are stored as a
  // data URL, so this cap is only a backstop.
  imageData: 800_000,
} as const

/**
 * Only raster data URLs are accepted for the avatar. SVG is deliberately
 * excluded because it can carry script.
 */
const DATA_IMAGE_PATTERN =
  /^data:image\/(?:png|jpe?g|webp);base64,[a-z0-9+/=]+$/i

export function isDataImageUrl(value: string) {
  return DATA_IMAGE_PATTERN.test(value)
}

/** Fields counted by the completeness meter, in display order. */
export const PROFILE_CHECKLIST: { key: keyof SeekerProfile; label: string }[] =
  [
    { key: "image", label: "Profile photo" },
    { key: "headline", label: "Headline" },
    { key: "location", label: "Location" },
    { key: "bio", label: "About you" },
    { key: "skills", label: "Skills" },
    { key: "resumeUrl", label: "Resume link" },
  ]

export const RECRUITER_PROFILE_CHECKLIST: {
  key: keyof SeekerProfile
  label: string
}[] = [
  { key: "image", label: "Profile photo" },
  { key: "headline", label: "Role or title" },
  { key: "companyName", label: "Company name" },
  { key: "location", label: "Location" },
  { key: "bio", label: "About & hiring intro" },
  { key: "companyWebsite", label: "Company website" },
]

function readString(value: unknown) {
  return typeof value === "string" ? value : ""
}

/** Turns the raw session user into the shape the profile form edits. */
export function readProfile(
  user: Record<string, unknown> | null | undefined
): SeekerProfile {
  if (!user) return EMPTY_PROFILE

  return {
    name: readString(user.name),
    image: readString(user.image),
    headline: readString(user.headline),
    phone: readString(user.phone),
    location: readString(user.location),
    bio: readString(user.bio),
    skills: readString(user.skills),
    portfolioUrl: readString(user.portfolioUrl),
    linkedinUrl: readString(user.linkedinUrl),
    githubUrl: readString(user.githubUrl),
    resumeUrl: readString(user.resumeUrl),
    companyName: readString(user.companyName),
    companyWebsite: readString(user.companyWebsite),
    companySize: readString(user.companySize),
    industry: readString(user.industry),
  }
}

/** "React, Node.js" -> ["React", "Node.js"], capped for the UI. */
export function parseSkills(skills: string, limit = 8) {
  return skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean)
    .slice(0, limit)
}

function computeCompleteness(
  profile: SeekerProfile,
  checklist: { key: keyof SeekerProfile; label: string }[]
) {
  const missing = checklist
    .filter(({ key }) => !String(profile[key] ?? "").trim())
    .map(({ label }) => label)

  const completed = checklist.length - missing.length

  return {
    completed,
    total: checklist.length,
    missing,
    percent: Math.round((completed / checklist.length) * 100),
  }
}

export function getProfileCompleteness(profile: SeekerProfile) {
  return computeCompleteness(profile, PROFILE_CHECKLIST)
}

export function getRecruiterProfileCompleteness(profile: SeekerProfile) {
  return computeCompleteness(profile, RECRUITER_PROFILE_CHECKLIST)
}

/** The first word of the name, or a neutral fallback for the greeting. */
export function getFirstName(name: string) {
  return name.trim().split(/\s+/)[0] || "there"
}

/** Only absolute http(s) links are stored, so the profile cannot hold `javascript:`. */
function safeUrl(value: string) {
  if (!value) return ""

  try {
    const url = new URL(value)

    if (url.protocol !== "https:" && url.protocol !== "http:") return ""

    return url.toString().slice(0, PROFILE_LIMITS.url)
  } catch {
    return ""
  }
}

/**
 * The avatar is either an absolute http(s) URL or a small image data URL
 * produced by the browser resizer in the profile editor.
 */
export function safeImageUrl(value: string) {
  if (!value) return ""

  if (value.startsWith("data:")) {
    if (value.length > PROFILE_LIMITS.imageData) return ""

    return isDataImageUrl(value) ? value : ""
  }

  return safeUrl(value)
}

function cleanText(value: unknown, limit: number) {
  if (typeof value !== "string") return ""

  return value.trim().slice(0, limit)
}

/**
 * Validates and trims whatever the form posted.
 * The action passes only these keys to Better Auth, so a client cannot sneak in
 * `role`, `emailVerified`, or any other protected field.
 */
export function sanitizeProfile(input: unknown): SeekerProfile {
  const data =
    input && typeof input === "object"
      ? (input as Record<string, unknown>)
      : ({} as Record<string, unknown>)

  return {
    name: cleanText(data.name, PROFILE_LIMITS.name),
    image: safeImageUrl(
      typeof data.image === "string" ? data.image.trim() : ""
    ),
    headline: cleanText(data.headline, PROFILE_LIMITS.headline),
    phone: cleanText(data.phone, PROFILE_LIMITS.phone),
    location: cleanText(data.location, PROFILE_LIMITS.location),
    bio: cleanText(data.bio, PROFILE_LIMITS.bio),
    // Keep the stored skills list predictable: "React, Next.js, MongoDB".
    skills: parseSkills(cleanText(data.skills, PROFILE_LIMITS.skills), 20).join(
      ", "
    ),
    portfolioUrl: safeUrl(cleanText(data.portfolioUrl, PROFILE_LIMITS.url)),
    linkedinUrl: safeUrl(cleanText(data.linkedinUrl, PROFILE_LIMITS.url)),
    githubUrl: safeUrl(cleanText(data.githubUrl, PROFILE_LIMITS.url)),
    resumeUrl: safeUrl(cleanText(data.resumeUrl, PROFILE_LIMITS.url)),
    companyName: cleanText(data.companyName, PROFILE_LIMITS.companyName),
    companyWebsite: safeUrl(cleanText(data.companyWebsite, PROFILE_LIMITS.url)),
    companySize: cleanText(data.companySize, PROFILE_LIMITS.companySize),
    industry: cleanText(data.industry, PROFILE_LIMITS.industry),
  }
}
