"use client"

import { useState, type FormEvent } from "react"
import {
  BriefcaseBusiness,
  CalendarDays,
  DollarSign,
  FileText,
  Globe,
  Loader2,
  MapPin,
  Save,
  X,
} from "lucide-react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { updateJobAction } from "@/lib/actions/job-actions"

import {
  JOB_CATEGORIES,
  JOB_TYPES,
  SALARY_FREQUENCIES,
  type Job,
  type JobFormData,
} from "../_data/jobData"

const inputClass =
  "h-10 border-white/10 bg-[#111118] text-white placeholder:text-zinc-600 focus-visible:border-[#7C65FF]/60 focus-visible:ring-[#7C65FF]/20"

const selectClass = `${inputClass} w-full data-[placeholder]:text-zinc-500`
const selectContentClass = "border-white/10 bg-[#16161D] text-white"
const labelClass = "text-[11px] font-medium text-zinc-400"

function toDateInputValue(value?: string) {
  if (!value) return ""
  return value.length >= 10 ? value.slice(0, 10) : value
}

function toInitialForm(job: Job): JobFormData {
  return {
    title: job.title ?? "",
    companyName: job.companyName ?? "",
    category: job.category || job.department || "",
    location: job.location ?? "",
    deadline: toDateInputValue(job.deadline),
    minSalary:
      job.minSalary !== undefined && job.minSalary !== null
        ? String(job.minSalary)
        : "",
    maxSalary:
      job.maxSalary !== undefined && job.maxSalary !== null
        ? String(job.maxSalary)
        : "",
    salaryFrequency: job.salaryFrequency || "per month",
    responsibilities: job.responsibilities ?? "",
    qualifications: job.qualifications ?? "",
  }
}

export function JobEditForm({
  job,
  onCancel,
  onSaved,
  compact = false,
}: {
  job: Job
  onCancel?: () => void
  onSaved?: (updatedJob: Job) => void
  compact?: boolean
}) {
  const jobId = job._id || job.id || ""
  const [formData, setFormData] = useState<JobFormData>(() => toInitialForm(job))
  const [jobType, setJobType] = useState<string>(job.jobType || "Full-time")
  const [isRemote, setIsRemote] = useState<boolean>(job.isRemote === true)
  const [saving, setSaving] = useState(false)

  const categoryOptions = JOB_CATEGORIES.includes(formData.category)
    ? JOB_CATEGORIES
    : formData.category
      ? [formData.category, ...JOB_CATEGORIES]
      : JOB_CATEGORIES

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!jobId) {
      toast.add({
        title: "Missing job ID",
        description: "This job could not be identified.",
        type: "error",
      })
      return
    }

    if (formData.title.trim().length < 3) {
      toast.add({
        title: "Title too short",
        description: "Job title must be at least 3 characters.",
        type: "error",
      })
      return
    }

    if (!formData.category) {
      toast.add({
        title: "Category required",
        description: "Please select a job category.",
        type: "error",
      })
      return
    }

    const minSalary = Number(formData.minSalary)
    const maxSalary = Number(formData.maxSalary)

    if (!Number.isFinite(minSalary) || !Number.isFinite(maxSalary)) {
      toast.add({
        title: "Invalid salary",
        description: "Please enter valid minimum and maximum salaries.",
        type: "error",
      })
      return
    }

    if (maxSalary < minSalary) {
      toast.add({
        title: "Invalid salary range",
        description: "Maximum salary must be at least the minimum salary.",
        type: "error",
      })
      return
    }

    setSaving(true)

    try {
      const payload = {
        ...formData,
        jobType,
        isRemote,
        minSalary,
        maxSalary,
      }

      const result = await updateJobAction(jobId, payload)

      const updatedJob: Job = {
        ...job,
        ...(result?.job ? (result.job as Partial<Job>) : {}),
        ...payload,
        _id: job._id || jobId,
      }

      toast.add({
        title: "Job updated",
        description: `"${updatedJob.title}" changes have been saved.`,
        type: "success",
      })

      onSaved?.(updatedJob)
    } catch (error) {
      console.error("Update Job Error:", error)
      toast.add({
        title: "Update failed",
        description:
          error instanceof Error
            ? error.message
            : "Could not update this job. Please try again.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Basics */}
      <section
        className={`space-y-4 rounded-2xl border border-white/[0.07] bg-[#0F0F13] ${
          compact ? "p-4" : "p-5 sm:p-6"
        }`}
      >
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] pb-3">
          <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#C3BCFF]">
            <BriefcaseBusiness className="size-3.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-white">Role details</h2>
            <p className="text-[11px] text-zinc-500">
              Title, company, category, and employment type
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-title" className={labelClass}>
            Job Title *
          </Label>
          <Input
            id="edit-title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Frontend Developer"
            className={inputClass}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-companyName" className={labelClass}>
              Company Name *
            </Label>
            <Input
              id="edit-companyName"
              name="companyName"
              value={formData.companyName}
              onChange={handleChange}
              placeholder="Your company name"
              className={inputClass}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className={labelClass}>Job Category *</Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, category: value ?? "" }))
              }
            >
              <SelectTrigger className={selectClass}>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent className={selectContentClass}>
                {categoryOptions.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label className={labelClass}>Job Type *</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {JOB_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setJobType(type)}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  jobType === type
                    ? "border-[#7C65FF] bg-[#7C65FF]/15 text-white"
                    : "border-white/10 bg-[#111118] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Location & Compensation */}
      <section
        className={`space-y-4 rounded-2xl border border-white/[0.07] bg-[#0F0F13] ${
          compact ? "p-4" : "p-5 sm:p-6"
        }`}
      >
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] pb-3">
          <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-sky-300">
            <MapPin className="size-3.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-white">
              Location, Compensation &amp; Deadline
            </h2>
            <p className="text-[11px] text-zinc-500">
              Workplace flexibility, salary range, and closing date
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#111118] p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <Globe className="size-4 shrink-0 text-[#C3BCFF]" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-white">
                Remote Work Allowed
              </p>
              <p className="text-[11px] text-zinc-500">
                Allow distributed or remote applications for this role.
              </p>
            </div>
          </div>
          <Switch
            checked={isRemote}
            onCheckedChange={setIsRemote}
            className="shrink-0"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-location" className={labelClass}>
              <MapPin className="mr-1 inline size-3" aria-hidden="true" />
              Job Location *
            </Label>
            <Input
              id="edit-location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. Dhaka, Bangladesh"
              className={inputClass}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-deadline" className={labelClass}>
              <CalendarDays className="mr-1 inline size-3" aria-hidden="true" />
              Application Deadline *
            </Label>
            <Input
              id="edit-deadline"
              name="deadline"
              type="date"
              value={formData.deadline}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="edit-minSalary" className={labelClass}>
              Minimum Salary *
            </Label>
            <div className="relative">
              <DollarSign
                className="pointer-events-none absolute top-3 left-3 size-3.5 text-zinc-500"
                aria-hidden="true"
              />
              <Input
                id="edit-minSalary"
                name="minSalary"
                type="number"
                min="0"
                value={formData.minSalary}
                onChange={handleChange}
                className={`${inputClass} pl-8`}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-maxSalary" className={labelClass}>
              Maximum Salary *
            </Label>
            <div className="relative">
              <DollarSign
                className="pointer-events-none absolute top-3 left-3 size-3.5 text-zinc-500"
                aria-hidden="true"
              />
              <Input
                id="edit-maxSalary"
                name="maxSalary"
                type="number"
                min="0"
                value={formData.maxSalary}
                onChange={handleChange}
                className={`${inputClass} pl-8`}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className={labelClass}>Salary Frequency *</Label>
            <Select
              value={formData.salaryFrequency}
              onValueChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  salaryFrequency: value ?? "per month",
                }))
              }
            >
              <SelectTrigger className={selectClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={selectContentClass}>
                {SALARY_FREQUENCIES.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Description */}
      <section
        className={`space-y-4 rounded-2xl border border-white/[0.07] bg-[#0F0F13] ${
          compact ? "p-4" : "p-5 sm:p-6"
        }`}
      >
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] pb-3">
          <span className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-emerald-300">
            <FileText className="size-3.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-white">
              Responsibilities &amp; Requirements
            </h2>
            <p className="text-[11px] text-zinc-500">
              Clear expectations help attract better-matched applicants
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-responsibilities" className={labelClass}>
            Key Responsibilities *
          </Label>
          <Textarea
            id="edit-responsibilities"
            name="responsibilities"
            value={formData.responsibilities}
            onChange={handleChange}
            rows={4}
            placeholder="Describe the main responsibilities of this position..."
            className="min-h-28 border-white/10 bg-[#111118] text-sm text-white placeholder:text-zinc-600 focus-visible:border-[#7C65FF]/60 focus-visible:ring-[#7C65FF]/20"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-qualifications" className={labelClass}>
            Qualifications &amp; Requirements *
          </Label>
          <Textarea
            id="edit-qualifications"
            name="qualifications"
            value={formData.qualifications}
            onChange={handleChange}
            rows={4}
            placeholder="List the required skills, experience, and qualifications..."
            className="min-h-28 border-white/10 bg-[#111118] text-sm text-white placeholder:text-zinc-600 focus-visible:border-[#7C65FF]/60 focus-visible:ring-[#7C65FF]/20"
            required
          />
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="size-3.5" aria-hidden="true" />
            Cancel
          </button>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="size-3.5" aria-hidden="true" />
          )}
          {saving ? "Saving changes..." : "Save changes"}
        </button>
      </div>
    </form>
  )
}
