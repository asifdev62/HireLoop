"use client"

import { useState } from "react"
import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Circle,
  Crown,
  Globe2,
  Link2,
  Mail,
  MapPin,
  Pencil,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react"

import { avatarClass } from "@/lib/application-display"
import {
  getRecruiterProfileCompleteness,
  parseSkills,
  RECRUITER_PROFILE_CHECKLIST,
  safeImageUrl,
  type SeekerProfile,
} from "@/lib/profile"
import { cn } from "@/lib/utils"

export type RecruiterProfileStats = {
  jobs: number | null
  applications: number | null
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

export function RecruiterProfileView({
  profile,
  email,
  memberSince,
  isPremium,
  stats,
  onEdit,
}: {
  profile: SeekerProfile
  email: string
  memberSince: string
  isPremium: boolean
  stats: RecruiterProfileStats
  onEdit: () => void
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null)

  const image = safeImageUrl(profile.image)
  const showImage = image.length > 0 && failedImage !== profile.image
  const displayName = profile.name.trim() || email.split("@")[0]
  const focusTags = parseSkills(profile.skills, 30)
  const completeness = getRecruiterProfileCompleteness(profile)

  const links = [
    {
      key: "companyWebsite",
      label: "Company website",
      value: profile.companyWebsite,
      icon: Globe2,
    },
    {
      key: "linkedinUrl",
      label: "LinkedIn",
      value: profile.linkedinUrl,
      icon: Briefcase,
    },
    {
      key: "portfolioUrl",
      label: "Careers / Showcase",
      value: profile.portfolioUrl,
      icon: Link2,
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
              <span className="rounded-full border border-sky-400/25 bg-sky-400/10 px-2.5 py-0.5 text-[10px] font-medium text-sky-300">
                Recruiter
              </span>
              {isPremium ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#7C65FF]/35 bg-[#7C65FF]/15 px-2.5 py-0.5 text-[10px] font-medium text-[#C3BCFF]">
                  <Crown className="size-2.5" aria-hidden="true" />
                  Recruiter Pro
                </span>
              ) : null}
            </div>

            <p className="mt-1.5 max-w-xl text-sm leading-6 text-zinc-400">
              {profile.headline.trim() ||
                "Add your role or title so candidates know who is leading hiring."}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-zinc-500">
              {profile.companyName.trim() ? (
                <span className="inline-flex items-center gap-1.5 text-zinc-300">
                  <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
                  {profile.companyName}
                </span>
              ) : null}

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
                Recruiter since {memberSince}
              </span>
            </div>
          </div>
        </section>

        {/* About -------------------------------------------------------- */}
        <Panel
          icon={UserRound}
          title="About & hiring philosophy"
          hint="What candidates learn about you and your team"
        >
          {profile.bio.trim() ? (
            <p className="text-sm leading-7 whitespace-pre-line text-zinc-300">
              {profile.bio}
            </p>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-6 text-center">
              <p className="text-xs text-zinc-500">
                You have not added an intro yet. Share your team culture, what
                roles you hire for, and what stands out in candidates.
              </p>
              <button
                type="button"
                onClick={onEdit}
                className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 text-[11px] font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                Add an intro
              </button>
            </div>
          )}
        </Panel>

        {/* Company details --------------------------------------------- */}
        <Panel
          icon={Building2}
          title="Company overview"
          hint="Organization information shown alongside your hiring brand"
        >
          {profile.companyName.trim() ||
          profile.industry.trim() ||
          profile.companySize.trim() ? (
            <dl className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.06] bg-[#111118] p-3.5">
                <dt className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                  Company
                </dt>
                <dd className="mt-1.5 truncate text-sm font-medium text-white">
                  {profile.companyName.trim() || "Not added"}
                </dd>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-[#111118] p-3.5">
                <dt className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                  Industry
                </dt>
                <dd className="mt-1.5 truncate text-sm font-medium text-white">
                  {profile.industry.trim() || "Not added"}
                </dd>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-[#111118] p-3.5">
                <dt className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                  Team size
                </dt>
                <dd className="mt-1.5 truncate text-sm font-medium text-white">
                  {profile.companySize.trim() || "Not added"}
                </dd>
              </div>
            </dl>
          ) : (
            <button
              type="button"
              onClick={onEdit}
              className="w-full rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-6 text-center text-xs text-zinc-500 transition-colors hover:border-[#7C65FF]/30 hover:text-zinc-300"
            >
              No company details yet. Click to add your company name, industry,
              and size.
            </button>
          )}
        </Panel>

        {/* Hiring focus ------------------------------------------------ */}
        <Panel
          icon={Sparkles}
          title="Hiring focus & roles"
          hint={`${focusTags.length.toLocaleString()} listed`}
        >
          {focusTags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {focusTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={onEdit}
              className="w-full rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-6 text-center text-xs text-zinc-500 transition-colors hover:border-[#7C65FF]/30 hover:text-zinc-300"
            >
              No hiring specialties added yet. Click to highlight the roles and
              skills you recruit for.
            </button>
          )}
        </Panel>

        {/* Links ------------------------------------------------------- */}
        <Panel
          icon={Link2}
          title="Links"
          hint="Company website, LinkedIn, and careers page"
        >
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
              No links yet. Add your company website, LinkedIn, or careers page.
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
            {RECRUITER_PROFILE_CHECKLIST.map(({ key, label }) => {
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
        <Panel icon={Mail} title="Contact details">
          <dl className="space-y-3 text-[11px]">
            <div>
              <dt className="text-zinc-500">Work email</dt>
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

            <div>
              <dt className="text-zinc-500">Company</dt>
              <dd className="mt-0.5 truncate font-medium text-zinc-200">
                {profile.companyName.trim() || "Not added"}
              </dd>
            </div>
          </dl>

          <p className="mt-4 border-t border-white/[0.06] pt-3 text-[10px] leading-5 text-zinc-600">
            Keep your contact and organization details current across your team.
          </p>
        </Panel>

        {/* Activity ---------------------------------------------------- */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/dashboard/recruiter/manage-jobs"
            className="group rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4 transition-colors hover:border-[#7C65FF]/35"
          >
            <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors group-hover:text-[#C3BCFF]">
              <Briefcase className="size-3.5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-xl font-semibold tracking-tight text-white">
              {stats.jobs === null ? "—" : stats.jobs.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[10px] text-zinc-500">Job posts</p>
          </Link>

          <Link
            href="/dashboard/recruiter/applications"
            className="group rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4 transition-colors hover:border-[#7C65FF]/35"
          >
            <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors group-hover:text-[#C3BCFF]">
              <Users className="size-3.5" aria-hidden="true" />
            </span>
            <p className="mt-3 text-xl font-semibold tracking-tight text-white">
              {stats.applications === null
                ? "—"
                : stats.applications.toLocaleString()}
            </p>
            <p className="mt-0.5 text-[10px] text-zinc-500">Applicants</p>
          </Link>
        </div>
      </aside>
    </div>
  )
}
