import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Compass,
  FileText,
  Lightbulb,
  MessagesSquare,
  Search,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"

import Cta from "@/components/Cta"
import Footer from "@/components/Footer"
import Navbar from "@/components/Navbar"

export const metadata: Metadata = {
  title: "Career Tips | hireloop",
  description:
    "Practical, no-fluff career advice for job searching, interviewing, negotiating offers, and growing in your role.",
}

type Tip = {
  title: string
  summary: string
  readTime: string
  takeaways: string[]
}

type Topic = {
  id: string
  title: string
  description: string
  icon: LucideIcon
  tips: Tip[]
}

const TOPICS: Topic[] = [
  {
    id: "get-hired",
    title: "Get hired faster",
    description:
      "Make fewer, better applications and give every one of them a reason to be read.",
    icon: Search,
    tips: [
      {
        title: "Write a resume for the role, not your career",
        summary:
          "A hiring manager spends about forty seconds on the first pass. Lead with the experience that maps directly to the job description, then support it with outcomes.",
        readTime: "6 min read",
        takeaways: [
          "Mirror the job title and the top three required skills in your first section.",
          "Replace duty lists with results: what changed, by how much, with whom.",
          "Cut anything older than ten years unless it is the reason you are qualified.",
        ],
      },
      {
        title: "Make your first ten applications count",
        summary:
          "Ten tailored applications beat a hundred identical ones. Track each role, the person who posted it, and the exact sentence you want them to remember.",
        readTime: "5 min read",
        takeaways: [
          "Keep a simple tracker: role, company, contact, date, next step.",
          "Apply within the first week of a posting going live.",
          "Reuse one cover-letter opening, but rewrite the middle for every role.",
        ],
      },
      {
        title: "Turn side projects into proof",
        summary:
          "If your work history is short, projects carry the weight. Show the decision-making behind them, not just a screenshot and a link.",
        readTime: "4 min read",
        takeaways: [
          "Write three lines per project: problem, approach, measurable result.",
          "Pick the project closest to the job you want, not the newest one.",
          "Link a demo or a write-up, and make sure it opens without a login.",
        ],
      },
    ],
  },
  {
    id: "interviews",
    title: "Interview with confidence",
    description:
      "Preparation that makes you calmer, answers that are easier to remember, and follow-ups that keep momentum.",
    icon: MessagesSquare,
    tips: [
      {
        title: "Prepare three stories, not thirty answers",
        summary:
          "Most behavioural questions are the same five questions in different clothes. Three strong, flexible stories will cover almost every version of them.",
        readTime: "7 min read",
        takeaways: [
          "Choose one win, one failure, and one conflict you resolved well.",
          "Use a structure: situation, decision, action, result.",
          "Say what you would do differently. It signals judgment, not weakness.",
        ],
      },
      {
        title: "Ask the questions that reveal the job",
        summary:
          "The interview is also your review of the role. Specific questions surface the parts of the job nobody puts in the description.",
        readTime: "5 min read",
        takeaways: [
          "Ask what success looks like in the first ninety days.",
          "Ask why the role is open and who you would work with most.",
          "Ask how feedback and decisions actually happen on the team.",
        ],
      },
      {
        title: "Close the loop after every interview",
        summary:
          "A short, specific follow-up keeps you visible without being pushy. It also makes the next conversation easier to schedule.",
        readTime: "3 min read",
        takeaways: [
          "Send a thank-you note within a day, referencing one thing you discussed.",
          "Restate the problem you would help solve and your first step.",
          "If you have not heard back by the stated date, ask once, plainly.",
        ],
      },
    ],
  },
  {
    id: "growth",
    title: "Negotiate & grow",
    description:
      "Handle the money conversation with evidence, then build a first year that earns the next offer.",
    icon: TrendingUp,
    tips: [
      {
        title: "Anchor the salary conversation early",
        summary:
          "Waiting until the final call usually costs you leverage. Bring a researched range into the first serious conversation and keep the discussion about scope.",
        readTime: "8 min read",
        takeaways: [
          "Research the range for the role, level, and location before you apply.",
          "Give a range with a floor you would genuinely accept.",
          "When asked for a number first, ask for the band for the role instead.",
        ],
      },
      {
        title: "Use a 90-day plan to stand out",
        summary:
          "A short written plan about what you would do in your first quarter is rare, concrete, and easy for a hiring manager to say yes to.",
        readTime: "5 min read",
        takeaways: [
          "Spend the first month learning the product, the customers, and the metrics.",
          "Pick one visible improvement to ship by day sixty.",
          "Review the plan with your manager in week one and adjust it together.",
        ],
      },
      {
        title: "Build a skill stack, not a checklist",
        summary:
          "Careers compound when skills connect. Choose a core, add adjacent skills that make it more useful, and keep a public record of the work.",
        readTime: "6 min read",
        takeaways: [
          "Pick one core skill and go deep enough to be trusted with it.",
          "Add one communication skill: writing, presenting, or teaching.",
          "Publish a short update after each project so your progress is visible.",
        ],
      },
    ],
  },
]

const SPRINT_STEPS = [
  {
    title: "Pick three roles that share a spine",
    description:
      "Same function, similar seniority, overlapping tools. Your application gets sharper when it is aimed at a type of role, not a single listing.",
  },
  {
    title: "Rewrite the top third of your resume",
    description:
      "Title line, summary, and two strongest results. That is the part a reviewer actually reads before deciding to continue.",
  },
  {
    title: "Send one message to a human",
    description:
      "A two-sentence note to the recruiter or hiring manager, naming the role and one relevant result. No essays, no flattery.",
  },
  {
    title: "Log the next step before you close the tab",
    description:
      "Date, contact, follow-up window. If there is no follow-up date on the calendar, the application quietly disappears.",
  },
]

const GUIDES = [
  { label: "Resume review checklist", href: "/career-tips#get-hired" },
  { label: "Interview story bank", href: "/career-tips#interviews" },
  { label: "Offer negotiation worksheet", href: "/career-tips#growth" },
]

export default function CareerTipsPage() {
  return (
    <main className="relative isolate min-h-screen overflow-x-clip bg-black text-white">
      <Navbar />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(ellipse_60%_55%_at_50%_-10%,rgba(92,83,254,0.28),transparent_70%)]"
      />

      {/* Hero */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5C53FE]/30 bg-[#5C53FE]/10 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#A79FFF] uppercase">
            <Sparkles className="size-3" aria-hidden="true" />
            Career tips
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Advice you can use
            <span className="block bg-linear-to-r from-white via-[#C7C2FF] to-[#7C65C1] bg-clip-text text-transparent">
              before the next deadline
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Short, practical guides for the parts of a job search nobody
            explains. Written by people who hire, for people who are tired of
            guessing.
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
              Get matched instead
            </Link>
          </div>
        </div>

        <nav
          aria-label="Career tip topics"
          className="mx-auto mt-12 flex max-w-2xl flex-wrap items-center justify-center gap-2"
        >
          {TOPICS.map((topic) => (
            <a
              key={topic.id}
              href={`#${topic.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/3 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-white/8 hover:text-white focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none"
            >
              <topic.icon className="size-3.5" aria-hidden="true" />
              {topic.title}
            </a>
          ))}
        </nav>
      </section>

      {/* Featured sprint */}
      <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-6 rounded-3xl border border-[#5C53FE]/30 bg-[#12121A] p-6 shadow-[0_30px_80px_-24px_rgba(92,83,254,0.35)] sm:p-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-zinc-300 uppercase">
              <Clock className="size-3" aria-hidden="true" />
              30-minute sprint
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              One application,
              <span className="block text-[#A79FFF]">done properly</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              A repeatable routine for the next role you actually want. Set a
              timer, work through the four steps, and close the tab knowing
              exactly what happens next.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/3 px-3 py-2 text-xs text-zinc-400">
              <Lightbulb className="size-3.5 text-[#A79FFF]" aria-hidden="true" />
              Tip: quality compounds. Two focused applications a day is plenty.
            </p>
          </div>

          <ol className="space-y-3">
            {SPRINT_STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex gap-3 rounded-xl border border-white/8 bg-[#0d0e13]/80 p-4"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#5C53FE]/15 text-xs font-semibold text-[#A79FFF]">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Topic sections */}
      {TOPICS.map((topic, topicIndex) => (
        <section
          key={topic.id}
          id={topic.id}
          className={
            topicIndex % 2 === 0
              ? "scroll-mt-28 bg-black px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
              : "scroll-mt-28 border-y border-white/8 bg-[#0a0a0d] px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
          }
        >
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <span className="flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-[#A79FFF]">
                  <topic.icon
                    className="size-5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </span>
                <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {topic.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {topic.description}
                </p>
              </div>
              <Link
                href="/browse-jobs"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-zinc-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none"
              >
                Try it on a live role
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-3">
              {topic.tips.map((tip) => (
                <li
                  key={tip.title}
                  className="flex h-full flex-col rounded-xl border border-white/[0.07] bg-[#0d0e13] p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/3 px-2 py-1 text-[10px] font-semibold tracking-[0.1em] text-zinc-400 uppercase">
                      <BookOpen className="size-3" aria-hidden="true" />
                      Guide
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
                      <Clock className="size-3" aria-hidden="true" />
                      {tip.readTime}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base leading-snug font-semibold text-white sm:text-lg">
                    {tip.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {tip.summary}
                  </p>

                  <div className="mt-auto pt-5">
                    <h4 className="text-[11px] font-semibold tracking-[0.12em] text-zinc-500 uppercase">
                      What to do
                    </h4>
                    <ul className="mt-2.5 space-y-2">
                      {tip.takeaways.map((takeaway) => (
                        <li
                          key={takeaway}
                          className="flex items-start gap-2 text-xs leading-relaxed text-zinc-400"
                        >
                          <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#5C53FE]/15 text-[#A79FFF]">
                            <Check className="size-2.5" aria-hidden="true" />
                          </span>
                          {takeaway}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {/* Guide downloads / jump links */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="size-1.5 rounded-full bg-[#7C65FF]" />
              <span className="text-[11px] font-semibold tracking-[0.28em] text-zinc-400 uppercase sm:text-xs">
                Keep the good ones
              </span>
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Three pages worth
              <span className="block text-zinc-400">bookmarking</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
              The checklists we come back to most often. Jump straight to the
              part of the guide you need, then get back to applying.
            </p>
          </div>

          <ul className="grid gap-3 sm:grid-cols-3">
            {GUIDES.map((guide) => (
              <li key={guide.label}>
                <a
                  href={guide.href}
                  className="group flex h-full flex-col justify-between gap-6 rounded-xl border border-white/8 bg-[#0d0e13]/80 p-4 transition-colors hover:border-white/20 hover:bg-[#121319] focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/3 text-[#A79FFF]">
                    <FileText className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-sm leading-snug font-medium text-white">
                    {guide.label}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors group-hover:text-white">
                    Jump in
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p className="text-sm leading-relaxed text-zinc-300">
            <span className="font-semibold text-white">Want the shortlist?</span>{" "}
            Create a free profile and we will send roles that fit your skills,
            not everything that was posted this week.
          </p>
          <Link
            href="/sign-up"
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-medium text-white transition-colors hover:border-white/25 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none"
          >
            <Compass className="size-4" aria-hidden="true" />
            Create a profile
          </Link>
        </div>
      </section>

      <Cta />
      <Footer />
    </main>
  )
}
