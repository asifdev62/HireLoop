import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  Compass,
  Eye,
  HeartHandshake,
  Quote,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react"

import Cta from "@/components/Cta"
import Footer from "@/components/Footer"
import Navbar from "@/components/Navbar"

export const metadata: Metadata = {
  title: "About | hireloop",
  description:
    "hireloop is the AI-native career platform for people who take their work seriously. Meet the team and the ideas behind it.",
}

type Value = {
  icon: LucideIcon
  title: string
  description: string
}

type Milestone = {
  year: string
  title: string
  description: string
}

type TeamMember = {
  name: string
  role: string
  initials: string
  focus: string
}

const VALUES: Value[] = [
  {
    icon: Eye,
    title: "Clarity over noise",
    description:
      "Salary, location, and work mode are on every listing. If a role cannot answer those three questions, it does not go live.",
  },
  {
    icon: ShieldCheck,
    title: "Proof over promises",
    description:
      "We verify companies and track reply times, so candidates can judge a role by what actually happens after they apply.",
  },
  {
    icon: HeartHandshake,
    title: "People over pipelines",
    description:
      "Hiring is a decision about someone's next few years. Every screen we build keeps a real person on the other side.",
  },
  {
    icon: Zap,
    title: "Small team, sharp focus",
    description:
      "We would rather do four things properly than twenty things halfway. That constraint shows up in the product.",
  },
]

const MILESTONES: Milestone[] = [
  {
    year: "2024",
    title: "A spreadsheet and a hunch",
    description:
      "hireloop started as a list of companies that actually replied to candidates. The list grew faster than the spreadsheet could hold.",
  },
  {
    year: "2025",
    title: "The first thousand roles",
    description:
      "We opened the platform to recruiters, added verified salary ranges, and shipped application tracking for every candidate.",
  },
  {
    year: "2026",
    title: "A calmer way to hire",
    description:
      "Today thousands of companies post on hireloop, and most roles get their first human reply within three days.",
  },
]

const TEAM: TeamMember[] = [
  {
    name: "Md Asif Ali",
    role: "Co-founder & CEO",
    initials: "MA",
    focus: "Product strategy",
  },
  {
    name: "Md Mehedi Hasan",
    role: "Co-founder & CTO",
    initials: "MM",
    focus: "Platform & AI",
  },
  {
    name: "Nupur Aktar Nuri",
    role: "Head of Product",
    initials: "NA",
    focus: "Candidate experience",
  },
  {
    name: "Sumaiya Islam Riya",
    role: "Design Lead",
    initials: "SI",
    focus: "Design systems",
  },
  {
    name: "Sanjida Islam Semin",
    role: "Head of Talent",
    initials: "SI",
    focus: "Company vetting",
  },
  {
    name: "Safwan Adnan Mahim",
    role: "Engineering Lead",
    initials: "SA",
    focus: "Applications & search",
  },
]

const STATS = [
  { value: "2,400+", label: "Companies vetted" },
  { value: "48k", label: "Candidates hired" },
  { value: "92", label: "Countries reached" },
  { value: "3 days", label: "Median first reply" },
]

export default function AboutPage() {
  return (
    <main className="relative isolate min-h-screen overflow-x-clip bg-black text-white">
      <Navbar />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(ellipse_60%_55%_at_50%_-10%,rgba(92,83,254,0.28),transparent_70%)]"
      />

      {/* Hero */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5C53FE]/30 bg-[#5C53FE]/10 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#A79FFF] uppercase">
            <Sparkles className="size-3" aria-hidden="true" />
            About hireloop
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Job hunting should feel
            <span className="block bg-linear-to-r from-white via-[#C7C2FF] to-[#7C65C1] bg-clip-text text-transparent">
              like a straight answer
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            We are building the career platform we wished existed: verified
            roles, visible salaries, and a short path from application to a real
            conversation. No black holes, no guesswork.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/browse-jobs"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-200 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none sm:w-auto"
            >
              Find your next role
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/career-tips"
              className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-white/15 bg-white/5 px-5 text-sm font-medium text-white transition-colors hover:border-white/25 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-violet-400/60 focus-visible:outline-none sm:w-auto"
            >
              Read career tips
            </Link>
          </div>
        </div>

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

      {/* Mission */}
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="size-1.5 rounded-full bg-[#7C65FF]" />
              <span className="text-[11px] font-semibold tracking-[0.28em] text-zinc-400 uppercase sm:text-xs">
                Our mission
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Make the honest path
              <span className="block text-zinc-400">the shortest one</span>
            </h2>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              <p>
                Most job boards optimize for volume. More listings, more clicks,
                more resumes into the void. Candidates end up applying to
                dozens of roles with no idea which ones are real, and small
                teams drown in applications they cannot review.
              </p>
              <p>
                hireloop is built around the opposite idea. A smaller set of
                verified roles, clear expectations on both sides, and a product
                that treats a reply as the minimum standard. When hiring works,
                everyone gets back to doing the work they are good at.
              </p>
            </div>
          </div>

          <figure className="relative isolate overflow-hidden rounded-3xl border border-[#5C53FE]/30 bg-[#12121A] p-6 shadow-[0_30px_80px_-24px_rgba(92,83,254,0.35)] sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_100%_0%,rgba(92,83,254,0.22),transparent_70%)]"
            />
            <Quote className="size-8 text-[#5C53FE]" aria-hidden="true" />
            <blockquote className="mt-4 text-lg leading-relaxed font-medium text-white sm:text-xl">
              &ldquo;The best hiring experience is the one where nobody has to
              wonder what is happening next.&rdquo;
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
              <span className="flex size-10 items-center justify-center rounded-full bg-[#5C53FE]/15 text-sm font-semibold text-[#A79FFF]">
                MA
              </span>
              <span>
                <span className="block text-sm font-semibold text-white">
                  Md Asif Ali
                </span>
                <span className="block text-xs text-zinc-500">
                  Co-founder &amp; CEO
                </span>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Values */}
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
                What we believe
              </span>
              <span className="size-1.5 rounded-full bg-[#7C65FF]" />
            </div>
            <h2 className="mx-auto mt-4 max-w-2xl bg-linear-to-b from-white via-white to-zinc-500 bg-clip-text text-3xl leading-tight font-bold tracking-tight text-transparent sm:text-4xl">
              Four rules we
              <span className="block">do not bend</span>
            </h2>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-4">
            {VALUES.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="flex items-start gap-4 rounded-xl border border-white/8 bg-[#0d0e13]/80 p-5 sm:p-6"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/3 text-[#A79FFF]">
                  <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white sm:text-base">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span className="size-1.5 rounded-full bg-[#7C65FF]" />
            <span className="text-[11px] font-semibold tracking-[0.28em] text-zinc-400 uppercase sm:text-xs">
              How we got here
            </span>
          </div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-4xl">
            A short history of
            <span className="block text-zinc-400">a long-term idea</span>
          </h2>
        </div>

        <ol className="mt-10 grid gap-3 sm:mt-12 sm:gap-4 md:grid-cols-3">
          {MILESTONES.map((milestone, index) => (
            <li
              key={milestone.year}
              className="relative rounded-xl border border-white/[0.07] bg-[#0d0e13] p-5 sm:p-6"
            >
              <span className="inline-flex items-center rounded-full border border-[#5C53FE]/30 bg-[#5C53FE]/10 px-2.5 py-1 text-[11px] font-semibold text-[#A79FFF]">
                {milestone.year}
              </span>
              <h3 className="mt-4 text-base font-semibold text-white">
                {milestone.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                {milestone.description}
              </p>
              <span
                aria-hidden="true"
                className="absolute top-8 right-6 text-5xl font-bold text-white/4"
              >
                0{index + 1}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Team */}
      <section className="border-y border-white/8 bg-[#0a0a0d] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="size-1.5 rounded-full bg-[#7C65FF]" />
                <span className="text-[11px] font-semibold tracking-[0.28em] text-zinc-400 uppercase sm:text-xs">
                  The team
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Small on purpose
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-zinc-400">
              We are a distributed team of designers, engineers, and recruiters
              who have all been on both sides of a bad hiring process.
            </p>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {TEAM.map((member) => (
              <li
                key={member.name}
                className="flex items-center gap-4 rounded-xl border border-white/8 bg-[#0d0e13]/80 p-4 sm:p-5"
              >
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-full border border-[#5C53FE]/30 bg-[#5C53FE]/15 text-sm font-semibold text-[#A79FFF]"
                >
                  {member.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {member.name}
                  </p>
                  <p className="truncate text-xs text-zinc-400">{member.role}</p>
                  <p className="mt-1 truncate text-[11px] tracking-wide text-zinc-600 uppercase">
                    {member.focus}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <p className="text-sm leading-relaxed text-zinc-300">
              <span className="font-semibold text-white">We are hiring too.</span>{" "}
              If calm, well-built software sounds like your kind of workplace,
              come say hello.
            </p>
            <Link
              href="/browse-jobs"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-medium text-white transition-colors hover:border-white/25 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none"
            >
              <Users className="size-4" aria-hidden="true" />
              See open roles
            </Link>
          </div>
        </div>
      </section>

      {/* A last note */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-4 sm:px-6 sm:pt-20 lg:px-8">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <span className="flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-[#A79FFF]">
            <Compass className="size-5" aria-hidden="true" />
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Still deciding where to start?
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Browse live roles, read the career guides, or create an account and
            let the matches come to you. There is no wrong first step.
          </p>
          <Link
            href="/career-tips"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A79FFF] transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none"
          >
            Explore career tips
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Cta />
      <Footer />
    </main>
  )
}
