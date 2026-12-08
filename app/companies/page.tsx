import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  Globe2,
  MapPin,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react"

import Footer from "@/components/Footer"
import Navbar from "@/components/Navbar"

export const metadata: Metadata = {
  title: "Companies | hireloop",
  description:
    "Explore the vetted companies hiring on hireloop, from early-stage teams to global product studios.",
}

type Company = {
  name: string
  logo: string
  industry: string
  location: string
  openRoles: number
  size: string
  blurb: string
}

type CompanyPromise = {
  icon: LucideIcon
  title: string
  description: string
}

const COMPANIES: Company[] = [
  {
    name: "Google",
    logo: "/logos/google.png",
    industry: "Search & Cloud",
    location: "Mountain View, CA",
    openRoles: 128,
    size: "10k+ people",
    blurb:
      "Work on products used by billions, from search infrastructure to applied AI research.",
  },
  {
    name: "Meta",
    logo: "/logos/meta.png",
    industry: "Social & AI",
    location: "Menlo Park, CA",
    openRoles: 96,
    size: "10k+ people",
    blurb:
      "Ship consumer-scale systems and help shape how the next billion people connect.",
  },
  {
    name: "Amazon",
    logo: "/logos/amazon.png",
    industry: "Commerce & Cloud",
    location: "Seattle, WA",
    openRoles: 214,
    size: "10k+ people",
    blurb:
      "Own problems end to end across logistics, AWS, devices, and everything in between.",
  },
  {
    name: "Apple",
    logo: "/logos/apple.png",
    industry: "Hardware & Software",
    location: "Cupertino, CA",
    openRoles: 74,
    size: "10k+ people",
    blurb:
      "Build tightly integrated products where craft, privacy, and performance all matter.",
  },
  {
    name: "Microsoft",
    logo: "/logos/microsoft.png",
    industry: "Cloud & Productivity",
    location: "Redmond, WA",
    openRoles: 163,
    size: "10k+ people",
    blurb:
      "Help teams and developers do more with cloud platforms, tooling, and Copilot.",
  },
  {
    name: "Netflix",
    logo: "/logos/netflix.png",
    industry: "Streaming & Media",
    location: "Los Gatos, CA",
    openRoles: 38,
    size: "5k+ people",
    blurb:
      "Join a high-trust team solving streaming, recommendations, and global content delivery.",
  },
  {
    name: "Spotify",
    logo: "/logos/spotify.png",
    industry: "Audio & Platform",
    location: "Stockholm, SE",
    openRoles: 52,
    size: "5k+ people",
    blurb:
      "Shape how the world discovers audio, from personalization to creator tools.",
  },
  {
    name: "Nvidia",
    logo: "/logos/nvidia.png",
    industry: "AI & Computing",
    location: "Santa Clara, CA",
    openRoles: 141,
    size: "10k+ people",
    blurb:
      "Build the hardware, compilers, and models that power modern accelerated computing.",
  },
  {
    name: "Tesla",
    logo: "/logos/tesla.png",
    industry: "Energy & Automotive",
    location: "Austin, TX",
    openRoles: 87,
    size: "10k+ people",
    blurb:
      "Work on electric vehicles, energy storage, and manufacturing at an unusual pace.",
  },
  {
    name: "Uber",
    logo: "/logos/uber.png",
    industry: "Mobility & Delivery",
    location: "San Francisco, CA",
    openRoles: 64,
    size: "10k+ people",
    blurb:
      "Keep millions of trips and deliveries moving with real-time systems and data.",
  },
  {
    name: "Airbnb",
    logo: "/logos/airbnb.png",
    industry: "Travel & Marketplace",
    location: "San Francisco, CA",
    openRoles: 29,
    size: "5k+ people",
    blurb:
      "Design trust into a global marketplace where hosts and guests meet in person.",
  },
  {
    name: "Adobe",
    logo: "/logos/adobe.png",
    industry: "Creative Software",
    location: "San Jose, CA",
    openRoles: 58,
    size: "10k+ people",
    blurb:
      "Build creative tools and generative features used by designers and marketers worldwide.",
  },
]

const PROMISES: CompanyPromise[] = [
  {
    icon: BadgeCheck,
    title: "Every listing is verified",
    description:
      "We review the company, the role, and the salary range before a job goes live. No ghost posts, no dead links.",
  },
  {
    icon: Globe2,
    title: "Remote-first, written down",
    description:
      "Location and work mode are explicit on every card, so you never apply for a role that turns out to be onsite-only.",
  },
  {
    icon: Users,
    title: "Real hiring teams",
    description:
      "Applications go to a person who can actually move you forward, not an inbox nobody opens.",
  },
]

const STATS = [
  { value: "2,400+", label: "Vetted companies" },
  { value: "18k", label: "Open roles today" },
  { value: "72h", label: "Median first reply" },
  { value: "94%", label: "Roles with a salary" },
]

export default function CompaniesPage() {
  return (
    <main className="relative isolate min-h-screen overflow-x-clip bg-black text-white">
      <Navbar />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(ellipse_60%_55%_at_50%_-10%,rgba(92,83,254,0.28),transparent_70%)]"
      />

      {/* Hero */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-10 sm:px-6 sm:pt-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5C53FE]/30 bg-[#5C53FE]/10 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#A79FFF] uppercase">
            <Sparkles className="size-3" aria-hidden="true" />
            Companies
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Teams that are
            <span className="block bg-linear-to-r from-white via-[#C7C2FF] to-[#7C65C1] bg-clip-text text-transparent">
              actually hiring
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Browse the companies building on hireloop. Each one has been checked
            for live roles, real salary ranges, and a hiring team that replies.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/browse-jobs"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-200 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none sm:w-auto"
            >
              Browse open roles
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-white/15 bg-white/5 px-5 text-sm font-medium text-white transition-colors hover:border-white/25 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-violet-400/60 focus-visible:outline-none sm:w-auto"
            >
              Hire on hireloop
            </Link>
          </div>
        </div>

        {/* Stats */}
        <dl className="mt-14 grid grid-cols-2 gap-3 sm:mt-16 sm:gap-4 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/8 bg-[#0d0e13]/80 px-4 py-5 text-center"
            >
              <dt className="text-[11px] font-semibold tracking-[0.12em] text-zinc-500 uppercase">
                {stat.label}
              </dt>
              <dd className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Company grid */}
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Featured companies
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
              A snapshot of who is hiring right now. Follow a company to hear
              about new roles first.
            </p>
          </div>
          <Link
            href="/browse-jobs"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none"
          >
            See all jobs
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {COMPANIES.map((company) => (
            <li key={company.name} className="h-full">
              <Link
                href={`/browse-jobs?search=${encodeURIComponent(company.name)}`}
                className="group flex h-full flex-col rounded-xl border border-white/[0.07] bg-[#0d0e13] p-5 transition-colors duration-300 hover:border-white/15 hover:bg-[#121319] focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white p-2">
                    <Image
                      src={company.logo}
                      alt={`${company.name} logo`}
                      width={48}
                      height={48}
                      className="size-full object-contain"
                    />
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-emerald-400"
                    />
                    Hiring
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-1.5">
                  <h3 className="text-lg font-semibold text-white">
                    {company.name}
                  </h3>
                  <BadgeCheck
                    className="size-4 text-[#A79FFF]"
                    aria-label="Verified company"
                  />
                </div>
                <p className="mt-0.5 text-xs font-medium tracking-wide text-zinc-500 uppercase">
                  {company.industry}
                </p>

                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                  {company.blurb}
                </p>

                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-xs text-zinc-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {company.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-3.5" aria-hidden="true" />
                    {company.size}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300">
                    <BriefcaseBusiness
                      className="size-4 text-zinc-500"
                      aria-hidden="true"
                    />
                    {company.openRoles} open roles
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-[#A79FFF] transition-colors group-hover:text-white">
                    View
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Why these companies */}
      <section className="relative isolate overflow-hidden bg-[#151516] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-95 bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,rgba(92,83,254,0.12),transparent)]"
        />

        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2.5">
              <span className="size-1.5 rounded-full bg-[#7C65FF]" />
              <span className="text-[11px] font-semibold tracking-[0.28em] text-zinc-400 uppercase sm:text-xs">
                The shortlist
              </span>
              <span className="size-1.5 rounded-full bg-[#7C65FF]" />
            </div>
            <h2 className="mx-auto mt-4 max-w-2xl bg-linear-to-b from-white via-white to-zinc-500 bg-clip-text text-3xl leading-tight font-bold tracking-tight text-transparent sm:text-4xl">
              Why these companies
              <span className="block">made the cut</span>
            </h2>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-3 sm:mt-12 sm:gap-4 md:grid-cols-3">
            {PROMISES.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="rounded-xl border border-white/8 bg-[#0d0e13]/80 p-5 sm:p-6"
              >
                <span className="flex size-11 items-center justify-center rounded-lg border border-white/10 bg-white/3 text-[#A79FFF]">
                  <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-white">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                  {description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Recruiter CTA */}
      <section className="bg-black px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl border border-[#5C53FE]/30 bg-[#12121A] px-6 py-14 text-center shadow-[0_30px_80px_-24px_rgba(92,83,254,0.35)] sm:px-10 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(92,83,254,0.3),transparent_70%)]"
          />
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Hiring? Meet the people
            <span className="block">who take work seriously</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Post a role, review every applicant, and move candidates through a
            pipeline built for small teams. Free for your first two posts.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/sign-up"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#5C53FE] px-5 text-sm font-semibold text-white shadow-[0_2px_12px_rgba(92,83,254,0.4)] transition-all hover:bg-[#4f46e5] hover:shadow-[0_4px_20px_rgba(92,83,254,0.6)] focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none sm:w-auto"
            >
              Start hiring
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-white/15 bg-white/5 px-5 text-sm font-medium text-white transition-colors hover:border-white/25 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-violet-400/60 focus-visible:outline-none sm:w-auto"
            >
              View pricing
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
