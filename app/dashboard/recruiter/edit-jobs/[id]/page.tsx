import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, BriefcaseBusiness, Sparkles } from "lucide-react"

import { getMyJobByIdAction } from "@/lib/actions/job-actions"
import { requireUser } from "@/lib/core/server"

import type { Job } from "../../_data/jobData"
import { EditJobPageClient } from "./_components/edit-job-page-client"

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireUser()
  const { id } = await params

  let job: Job | null = null

  try {
    job = (await getMyJobByIdAction(id)) as Job
  } catch {
    job = null
  }

  if (!job) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <div className="mx-auto w-full max-w-[1100px] px-4 pt-4 pb-10 sm:px-6 lg:px-8 lg:pt-6">
        <section className="relative isolate overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0C0C11] px-5 py-6 sm:px-8 sm:py-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,101,255,0.25),transparent_55%),radial-gradient(ellipse_at_80%_120%,rgba(56,189,248,0.16),transparent_60%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)] [background-size:36px_36px] opacity-[0.12]"
          />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C65FF]/30 bg-[#7C65FF]/10 px-3 py-1 text-[11px] font-medium text-[#C3BCFF]">
                <Sparkles className="size-3" aria-hidden="true" />
                Update job post
              </span>

              <h1 className="mt-3 text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
                Edit{" "}
                <span className="bg-gradient-to-r from-[#C3BCFF] via-[#8B7BFF] to-[#38BDF8] bg-clip-text text-transparent">
                  {job.title}
                </span>
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
                Keep role requirements, compensation, and deadline accurate for
                incoming applicants.
              </p>
            </div>

            <Link
              href="/dashboard/recruiter/manage-jobs"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to Manage Jobs
            </Link>
          </div>
        </section>

        <div className="mt-5">
          <div className="mb-3 flex items-center gap-2 text-xs text-zinc-500">
            <BriefcaseBusiness className="size-3.5" aria-hidden="true" />
            <span>{job.companyName}</span>
          </div>
          <EditJobPageClient job={job} />
        </div>
      </div>
    </div>
  )
}
