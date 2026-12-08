import Image from "next/image"

export default function Loading() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#08080A] px-4 py-16 text-white"
    >
      <span className="sr-only">Loading...</span>

      {/* Ambient purple glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(92,83,254,0.18),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5C53FE]/10 blur-[130px]"
      />

      <div className="flex flex-col items-center gap-7 text-center">
        <Image
          src="/images/logo.png"
          alt="hireloop"
          width={154}
          height={44}
          priority
          className="h-8 w-auto animate-pulse"
        />

        {/* Orbiting spinner */}
        <div className="relative flex size-16 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-white/10"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#5C53FE] border-r-[#5C53FE]/40 [animation-duration:1.1s]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-2.5 rounded-full bg-[#5C53FE]/10"
          />
          <span
            aria-hidden="true"
            className="size-2.5 animate-ping rounded-full bg-[#5C53FE]"
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-200">
            Loading your experience
          </p>
          <p className="text-xs text-zinc-500">
            Hang tight — good things are on the way.
          </p>
        </div>

        {/* Bouncing progress dots */}
        <div aria-hidden="true" className="flex items-center gap-1.5">
          <span className="size-1.5 animate-bounce rounded-full bg-[#5C53FE] [animation-delay:-0.3s]" />
          <span className="size-1.5 animate-bounce rounded-full bg-[#5C53FE]/70 [animation-delay:-0.15s]" />
          <span className="size-1.5 animate-bounce rounded-full bg-[#5C53FE]/40" />
        </div>
      </div>

      <p className="absolute bottom-6 text-[11px] tracking-wide text-zinc-600">
        &copy; {new Date().getFullYear()} HireLoop
      </p>
    </main>
  )
}
