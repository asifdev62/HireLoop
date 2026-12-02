"use client"

import { useState } from "react"
import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Circle,
  Code2,
  FileText,
  Globe2,
  Link2,
  Mail,
  MapPin,
  Pencil,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react"

import { avatarClass } from "@/lib/application-display"
import {
  getProfileCompleteness,
  parseSkills,
  PROFILE_CHECKLIST,
  safeImageUrl,
  type SeekerProfile,
} from "@/lib/profile"
import { cn } from "@/lib/utils"

export type ProfileStats = {
  applications: number | null
  savedJobs: number | null
}

function hostOf(value: string) {
  try {
    return new URL(value).hostname.replace(/^www\./, "")
  } catch {
    return value
  }
}

function Panel({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: LucideIcon
  title: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]">
      <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
        <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
          <Icon className="size-3.5" aria-hidden="true" />
        </span>

        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {hint ? (
            <p className="mt-0.5 text-[11px] text-zinc-500">{hint}</p>
          ) : null}
        </div>
      </div>

      <div className="p-4 sm:p-5">{children}</div>
    </section>
  )
}

export function ProfileView({
  profile,
  email,
  memberSince,
  stats,
  onEdit,
}: {
  profile: SeekerProfile
  email: string
  memberSince: string
  stats: ProfileStats
  onEdit: () => void
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null)

  const image = safeImageUrl(profile.image)
  const showImage = image.length > 0 && failedImage !== profile.image
  const displayName = profile.name.trim() || email.split("@")[0]
  const skills = parseSkills(profile.skills, 30)
  const completeness = getProfileCompleteness(profile)

  const links = [
    {
      key: "resumeUrl",
      label: "Resume",
      value: profile.resumeUrl,
      icon: FileText,
    },
    {
      key: "portfolioUrl",
      label: "Portfolio",
      value: profile.portfolioUrl,
      icon: Globe2,
    },
    {
      key: "linkedinUrl",
      label: "LinkedIn",
      value: profile.linkedinUrl,
      icon: Briefcase,
    },
    {
      key: "githubUrl",
      label: "GitHub",
      value: profile.githubUrl,
      icon: Code2,
    },
  ].filter((link) => link.value.trim().length > 0)

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* Left column -------------------------------------------------- */}
      <div className="min-w-0 space-y-5">
        {/* Profile header --------------------------------------------- */}
        <section className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0F0F13]">
          <div className="relative h-28 overflow-hidden bg-[radial-gradient(ellipse_at_top_left,rgba(124,101,255,0.5),transparent_65%),radial-gradient(ellipse_at_85%_130%,rgba(56,189,248,0.35),transparent_60%)] sm:h-32">
            <div
              aria-hidden="true"
              className="absolute inset-0 [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_80%)] [background-size:32px_32px] opacity-[0.12]"
            />

            <button
              type="button"
              onClick={onEdit}
              className="absolute top-1/2 right-4 inline-flex h-10 shrink-0 -translate-y-1/2 items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white shadow-lg shadow-black/20 transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none sm:right-5"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Edit profile
            </button>
          </div>

          <div className="px-4 pb-5 sm:px-6">
            <div className="-mt-10 w-fit sm:-mt-12">
              {showImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt={`${displayName}'s profile photo`}
                  onError={() => setFailedImage(profile.image)}
                  className="size-20 shrink-0 rounded-3xl border-4 border-[#0F0F13] bg-[#0F0F13] object-cover sm:size-24"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-20 shrink-0 items-center justify-center rounded-3xl border-4 border-[#0F0F13] text-2xl font-semibold sm:size-24 sm:text-3xl",
                    avatarClass(displayName)
                  )}
                >
                  {displayName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <h1 className="text-2xl leading-tight font-semibold tracking-tight text-white">
                {displayName}
              </h1>
              <span className="rounded-full border border-[#7C65FF]/30 bg-[#7C65FF]/10 px-2.5 py-0.5 text-[10px] font-medium text-[#C3BCFF]">
                Student
              </span>
            </div>

            <p className="mt-1.5 max-w-xl text-sm leading-6 text-zinc-400">
              {profile.headline.trim() ||
                "Add a headline so recruiters know what you study and what you are looking for."}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                {profile.location.trim() || "Location not set"}
              </span>

              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                {email}
              </span>

              <span className="inline-flex items-center gap-1.5">
                <CalendarDays
                  className="size-3.5 shrink-0"
                  aria-hidden="true"
                />
                Student since {memberSince}
              </span>
            </div>
          </div>
        </section>

        {/* About -------------------------------------------------------- */}
        <Panel icon={UserRound} title="About" hint="A short introduction">
          {profile.bio.trim() ? (
            <p className="text-sm leading-7 whitespace-pre-line text-zinc-300">
              {profile.bio}
            </p>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-6 text-center">
              <p className="text-xs text-zinc-500">
                You have not written an intro yet. Tell recruiters what you
                study, what you build, and what you want next.
              </p>
              <button
                type="button"
                onClick={onEdit}
                className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                Add a bio
              </button>
            </div>
          )}
        </Panel>

        {/* Skills ------------------------------------------------------ */}
        <Panel
          icon={Sparkles}
          title="Skills"
          hint={`${skills.length.toLocaleString()} listed`}
        >
          {skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={onEdit}
              className="w-full rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-6 text-center text-xs text-zinc-500 transition-colors hover:border-[#7C65FF]/30 hover:text-zinc-300"
            >
              No skills added yet. Click to add your strongest ones.
            </button>
          )}
        </Panel>

        {/* Links ------------------------------------------------------- */}
        <Panel icon={Link2} title="Links" hint="Resume, portfolio and profiles">
          {links.length > 0 ? (
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {links.map(({ key, label, value, icon: Icon }) => (
                <li key={key}>
                  <a
                    href={value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#111118] px-3.5 py-3 transition-colors hover:border-[#7C65FF]/35 hover:bg-[#12121a]"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors group-hover:text-[#C3BCFF]">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-zinc-200">
                        {label}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-zinc-500">
                        {hostOf(value)}
                      </span>
                    </span>

                    <ArrowUpRight
                      className="size-3.5 shrink-0 text-zinc-600 transition-colors group-hover:text-white"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <button
              type="button"
              onClick={onEdit}
              className="w-full rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-6 text-center text-xs text-zinc-500 transition-colors hover:border-[#7C65FF]/30 hover:text-zinc-300"
            >
              No links yet. Add your resume, portfolio, LinkedIn, or GitHub.
            </button>
          )}
        </Panel>
      </div>

      {/* Right column ------------------------------------------------- */}
      <aside className="min-w-0 space-y-5">
        {/* Completeness ------------------------------------------------ */}
        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]">
          <div className="border-b border-white/[0.06] px-4 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-white">
                Profile strength
              </h2>
              <span className="text-sm font-semibold text-white">
                {completeness.percent}%
              </span>
            </div>

            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7C65FF] to-[#38BDF8]"
                style={{ width: `${completeness.percent}%` }}
              />
            </div>
          </div>

          <ul className="space-y-2.5 p-4">
            {PROFILE_CHECKLIST.map(({ key, label }) => {
              const done = String(profile[key] ?? "").trim().length > 0

              return (
                <li key={key} className="flex items-center gap-2.5 text-[11px]">
                  {done ? (
                    <CheckCircle2
                      className="size-4 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="size-4 shrink-0 text-zinc-700"
                      aria-hidden="true"
                    />
                  )}

                  <span className={done ? "text-zinc-400" : "text-zinc-300"}>
                    {label}
                  </span>
                </li>
              )
            })}
          </ul>

          <div className="border-t border-white/[0.06] p-3.5">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              {completeness.missing.length === 0
                ? "Edit profile"
                : "Finish your profile"}
            </button>
          </div>
        </section>

        {/* Details ----------------------------------------------------- */}
        <Panel icon={Mail} title="Your details">
          <dl className="space-y-3 text-[11px]">
            <div>
              <dt className="text-zinc-500">Email</dt>
              <dd className="mt-0.5 truncate font-medium text-zinc-200">
                {email}
              </dd>
            </div>

            <div>
              <dt className="text-zinc-500">Phone</dt>
              <dd className="mt-0.5 truncate font-medium text-zinc-200">
                {profile.phone.trim() || "Not added"}
              </dd>
            </div>

            <div>
              <dt className="text-zinc-500">Location</dt>
              <dd className="mt-0.5 truncate font-medium text-zinc-200">
                {profile.location.trim() || "Not added"}
              </dd>
            </div>
          </dl>

          <p className="mt-4 border-t border-white/[0.06] pt-3 text-[10px] leading-5 text-zinc-600">
            Your email and phone are yours. Edit them any time from this page.
          </p>
        </Panel>

        {/* Activity ---------------------------------------------------- */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/dashboard/seeker/applications"
            className="group rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4 transition-colors hover:border-[#7C65FF]/35"
          >
            <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors group-hover:text-[#C3BCFF]">
              <Send className="size-3.5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-xl font-semibold tracking-tight text-white">
              {stats.applications === null
                ? "—"
                : stats.applications.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[10px] text-zinc-500">Applications</p>
          </Link>

          <Link
            href="/dashboard/seeker/saved-jobs"
            className="group rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4 transition-colors hover:border-[#7C65FF]/35"
          >
            <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors group-hover:text-[#C3BCFF]">
              <Bookmark className="size-3.5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-xl font-semibold tracking-tight text-white">
              {stats.savedJobs === null
                ? "—"
                : stats.savedJobs.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[10px] text-zinc-500">Saved jobs</p>
          </Link>
        </div>
      </aside>
    </div>
  )
}
