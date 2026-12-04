"use client"

import { useState } from "react"
import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Circle,
  CreditCard,
  Link2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react"

import type { AdminProfileStats } from "@/lib/admin-types"
import { ADMIN_PROFILE_CHECKLIST } from "@/lib/admin-types"
import { adminProfileCompleteness } from "@/lib/admin-format"
import { avatarClass } from "@/lib/application-display"
import { safeImageUrl, type SeekerProfile } from "@/lib/profile"
import { cn } from "@/lib/utils"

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

function hostOf(value: string) {
  try {
    return new URL(value).hostname.replace(/^www\./, "")
  } catch {
    return value
  }
}

export function AdminProfileView({
  profile,
  email,
  memberSince,
  stats,
  onEdit,
}: {
  profile: SeekerProfile
  email: string
  memberSince: string
  stats: AdminProfileStats
  onEdit: () => void
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null)

  const image = safeImageUrl(profile.image)
  const showImage = image.length > 0 && failedImage !== profile.image
  const displayName = profile.name.trim() || email.split("@")[0] || "Admin"
  const completeness = adminProfileCompleteness(profile)

  const links = [
    {
      key: "linkedinUrl",
      label: "LinkedIn",
      value: profile.linkedinUrl,
      icon: Link2,
    },
    {
      key: "portfolioUrl",
      label: "Portfolio / Website",
      value: profile.portfolioUrl,
      icon: ArrowUpRight,
    },
  ].filter((link) => link.value.trim().length > 0)

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* Left column -------------------------------------------------- */}
      <div className="min-w-0 space-y-5">
        <section className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0F0F13]">
          <div className="relative h-28 overflow-hidden bg-[radial-gradient(ellipse_at_top_left,rgba(124,101,255,0.5),transparent_65%),radial-gradient(ellipse_at_85%_130%,rgba(251,191,36,0.28),transparent_60%)] sm:h-32">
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

              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-medium text-amber-300">
                <ShieldCheck className="size-2.5" aria-hidden="true" />
                Admin
              </span>
            </div>

            <p className="mt-1.5 max-w-xl text-sm leading-6 text-zinc-400">
              {profile.headline.trim() ||
                "Add a headline so teammates know what you look after on Hireloop."}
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
                Admin since {memberSince}
              </span>
            </div>
          </div>
        </section>

        <Panel
          icon={UserRound}
          title="About you"
          hint="How you appear across the admin workspace"
        >
          {profile.bio.trim() ? (
            <p className="text-sm leading-7 whitespace-pre-line text-zinc-300">
              {profile.bio}
            </p>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.015] px-4 py-6 text-center">
              <p className="text-xs text-zinc-500">
                You have not added an intro yet. Share what you manage and how
                teammates can reach you.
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

        <Panel
          icon={Phone}
          title="Contact details"
          hint="Private to the admin workspace"
        >
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.06] bg-[#111118] p-3.5">
              <dt className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Email
              </dt>
              <dd className="mt-1.5 truncate text-sm font-medium text-white">
                {email}
              </dd>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#111118] p-3.5">
              <dt className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Phone
              </dt>
              <dd className="mt-1.5 truncate text-sm font-medium text-white">
                {profile.phone.trim() || "Not added"}
              </dd>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#111118] p-3.5">
              <dt className="text-[10px] tracking-[0.12em] text-zinc-500 uppercase">
                Location
              </dt>
              <dd className="mt-1.5 truncate text-sm font-medium text-white">
                {profile.location.trim() || "Not added"}
              </dd>
            </div>
          </dl>
        </Panel>

        <Panel
          icon={Link2}
          title="Links"
          hint="Your professional profiles"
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
              No links yet. Add LinkedIn or a portfolio so teammates can find
              you.
            </button>
          )}
        </Panel>
      </div>

      {/* Right column ------------------------------------------------- */}
      <aside className="min-w-0 space-y-5">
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
            {ADMIN_PROFILE_CHECKLIST.map(({ key, label }) => {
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

        <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]">
          <div className="border-b border-white/[0.06] px-4 py-3.5">
            <h2 className="text-sm font-semibold text-white">
              Platform at a glance
            </h2>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              The data you manage every day
            </p>
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/[0.06]">
            <Link
              href="/dashboard/admin/users"
              className="group p-4 text-center transition-colors hover:bg-white/[0.02]"
            >
              <Users
                className="mx-auto size-4 text-zinc-500 transition-colors group-hover:text-[#C3BCFF]"
                aria-hidden="true"
              />
              <p className="mt-2 text-lg font-semibold text-white">
                {stats.users.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[10px] text-zinc-500">Users</p>
            </Link>

            <Link
              href="/dashboard/admin/jobs"
              className="group p-4 text-center transition-colors hover:bg-white/[0.02]"
            >
              <BriefcaseBusiness
                className="mx-auto size-4 text-zinc-500 transition-colors group-hover:text-[#C3BCFF]"
                aria-hidden="true"
              />
              <p className="mt-2 text-lg font-semibold text-white">
                {stats.jobs.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[10px] text-zinc-500">Jobs</p>
            </Link>

            <Link
              href="/dashboard/admin/payments"
              className="group p-4 text-center transition-colors hover:bg-white/[0.02]"
            >
              <CreditCard
                className="mx-auto size-4 text-zinc-500 transition-colors group-hover:text-[#C3BCFF]"
                aria-hidden="true"
              />
              <p className="mt-2 text-lg font-semibold text-white">
                {stats.payments.toLocaleString()}
              </p>
              <p className="mt-0.5 text-[10px] text-zinc-500">Payments</p>
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4">
          <span className="flex size-8 items-center justify-center rounded-lg border border-amber-400/20 bg-amber-400/10 text-amber-300">
            <ShieldCheck className="size-4" aria-hidden="true" />
          </span>
          <h2 className="mt-2.5 text-xs font-semibold text-white">
            Admin access
          </h2>
          <p className="mt-1 text-[11px] leading-5 text-zinc-500">
            Your role is managed in the database. Keep this profile current so
            recruiters and teammates know who reviewed their listings.
          </p>
        </section>
      </aside>
    </div>
  )
}
