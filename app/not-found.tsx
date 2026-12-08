import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Compass, Home, Search } from "lucide-react"

const quickLinks = [
  { label: "Browse Jobs", href: "/browse-jobs" },
  { label: "Companies", href: "/companies" },
  { label: "Pricing", href: "/pricing" },
]

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-hidden bg-[#08080A] text-white">
      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(92,83,254,0.18),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -z-10 size-[520px] -translate-x-1/2 rounded-full bg-[#5C53FE]/10 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 -z-10 size-96 rounded-full bg-violet-500/[0.07] blur-[140px]"
      />

      <header className="flex justify-center pt-8 pb-4">
        <Link
          href="/"
          aria-label="hireloop home"
          className="rounded-md transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none"
        >
          <Image
            src="/images/logo.png"
            alt="hireloop"
            width={154}
            height={44}
            priority
            className="h-8 w-auto"
          />
        </Link>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="relative w-full max-w-xl text-center">
          {/* Dashed orbit decoration behind the number */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 left-1/2 -z-10 size-64 -translate-x-1/2 rounded-full border border-dashed border-white/10 sm:size-80"
          />

          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase backdrop-blur-sm">
            <span className="size-1.5 animate-pulse rounded-full bg-[#5C53FE]" />
            Error 404
          </span>

          <div className="relative mx-auto mt-4 flex w-fit items-center justify-center">
            <span className="bg-linear-to-b from-white via-white/80 to-white/10 bg-clip-text text-8xl font-black tracking-tighter text-transparent sm:text-9xl">
              404
            </span>
            <span className="absolute -top-3 -right-9 flex size-11 rotate-12 items-center justify-center rounded-2xl border border-[#5C53FE]/30 bg-[#5C53FE]/10 text-[#a89bff] shadow-[0_0_30px_rgba(92,83,254,0.35)] backdrop-blur-sm sm:-right-12 sm:size-12">
              <Compass
                aria-hidden="true"
                className="size-5 animate-[spin_12s_linear_infinite] sm:size-6"
              />
            </span>
          </div>

          <h1 className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
            This page is off the map
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
            The job listing, company, or page you&apos;re looking for may have
            moved, expired, or never existed. Let&apos;s get you back on track.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#5C53FE] px-6 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(92,83,254,0.35)] transition-all hover:bg-[#4f46e5] hover:shadow-[0_10px_36px_rgba(92,83,254,0.5)] focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none active:scale-95 sm:w-auto"
            >
              <Home className="size-4" aria-hidden="true" />
              Back to Home
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/browse-jobs"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-6 text-sm font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:outline-none sm:w-auto"
            >
              <Search className="size-4" aria-hidden="true" />
              Browse Jobs
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-zinc-500">
            <span>Popular:</span>
            {quickLinks.map((link, index) => (
              <span key={link.href} className="flex items-center gap-2">
                <Link
                  href={link.href}
                  className="rounded-sm text-zinc-400 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#5C53FE]/60 focus-visible:outline-none"
                >
                  {link.label}
                </Link>
                {index < quickLinks.length - 1 && (
                  <span aria-hidden="true" className="text-zinc-700">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      <footer className="pb-6 text-center text-[11px] tracking-wide text-zinc-600">
        &copy; {new Date().getFullYear()} HireLoop. All rights reserved.
      </footer>
    </main>
  )
}
