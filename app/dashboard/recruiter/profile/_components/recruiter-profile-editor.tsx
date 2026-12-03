"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Circle,
  ImagePlus,
  Link2,
  Loader2,
  MapPin,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react"

import { toast } from "@/components/ui/toast"
import { updateProfileAction } from "@/lib/actions/profile"
import { avatarClass } from "@/lib/application-display"
import { authClient } from "@/lib/auth-client"
import {
  getRecruiterProfileCompleteness,
  parseSkills,
  PROFILE_LIMITS,
  RECRUITER_PROFILE_CHECKLIST,
  safeImageUrl,
  type SeekerProfile,
} from "@/lib/profile"
import { cn } from "@/lib/utils"

const HIRING_SUGGESTIONS = [
  "Frontend",
  "Backend",
  "Full Stack",
  "Product Design",
  "Data Science",
  "DevOps",
  "Mobile",
  "Internships",
  "Remote Roles",
  "QA & Testing",
]

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024
const AVATAR_SIZE = 384

const inputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-[#111118] px-3.5 text-sm text-white placeholder:text-zinc-600 transition-colors focus:border-[#7C65FF]/60 focus:ring-2 focus:ring-[#7C65FF]/15 focus:outline-none"

const textareaClass =
  "min-h-28 w-full resize-y rounded-xl border border-white/10 bg-[#111118] px-3.5 py-2.5 text-sm leading-6 text-white placeholder:text-zinc-600 transition-colors focus:border-[#7C65FF]/60 focus:ring-2 focus:ring-[#7C65FF]/15 focus:outline-none"

const labelClass = "mb-1.5 block text-[11px] font-medium text-zinc-400"

const HREF_FIELDS: { key: keyof SeekerProfile; label: string }[] = [
  { key: "companyWebsite", label: "company website" },
  { key: "linkedinUrl", label: "LinkedIn" },
  { key: "portfolioUrl", label: "careers page" },
]

function isInvalidUrl(value: string) {
  if (!value.trim()) return false

  try {
    const url = new URL(value.trim())
    return url.protocol !== "https:" && url.protocol !== "http:"
  } catch {
    return true
  }
}

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error("Could not read that image"))
    }

    image.src = objectUrl
  })
}

async function resizeImage(file: File) {
  const image = await loadImage(file)
  const scale = Math.min(1, AVATAR_SIZE / Math.max(image.width, image.height))
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext("2d")
  if (!context) throw new Error("Could not process that image")

  context.fillStyle = "#0f0f13"
  context.fillRect(0, 0, width, height)
  context.drawImage(image, 0, 0, width, height)

  const webp = canvas.toDataURL("image/webp", 0.82)
  return webp.startsWith("data:image/webp")
    ? webp
    : canvas.toDataURL("image/jpeg", 0.85)
}

function SectionCard({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: LucideIcon
  title: string
  hint: string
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
          <p className="mt-0.5 text-[11px] text-zinc-500">{hint}</p>
        </div>
      </div>

      <div className="p-4 sm:p-5">{children}</div>
    </section>
  )
}

export function RecruiterProfileEditor({
  initialProfile,
  email,
  onCancel,
  onSaved,
}: {
  initialProfile: SeekerProfile
  email: string
  onCancel: () => void
  onSaved: (profile: SeekerProfile) => void
}) {
  const router = useRouter()
  const { refetch } = authClient.useSession()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [draft, setDraft] = useState<SeekerProfile>(initialProfile)
  const [baseline, setBaseline] = useState<SeekerProfile>(initialProfile)
  const [saving, setSaving] = useState(false)
  const [processingImage, setProcessingImage] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [justSaved, setJustSaved] = useState(false)
  const [failedImage, setFailedImage] = useState<string | null>(null)

  const completeness = getRecruiterProfileCompleteness(draft)
  const focusTags = parseSkills(draft.skills)
  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline)
  const safeImage = safeImageUrl(draft.image)
  const showImage = safeImage.length > 0 && failedImage !== draft.image

  function update<K extends keyof SeekerProfile>(
    key: K,
    value: SeekerProfile[K]
  ) {
    setDraft((current) => ({ ...current, [key]: value }))
    setJustSaved(false)
  }

  function addTag(tag: string) {
    if (focusTags.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      return
    }
    update("skills", [...focusTags, tag].join(", "))
  }

  function reset() {
    setDraft(baseline)
    setError(null)
    setJustSaved(false)
  }

  function cancel() {
    if (dirty && !window.confirm("Discard your unsaved changes?")) return
    onCancel()
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) return
    setError(null)

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.")
      return
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setError("That image is larger than 8 MB. Choose a smaller photo.")
      return
    }

    setProcessingImage(true)

    try {
      const dataUrl = await resizeImage(file)
      if (dataUrl.length > PROFILE_LIMITS.imageData) {
        setError("That image is still too large. Try a simpler photo.")
        return
      }

      setFailedImage(null)
      update("image", dataUrl)
    } catch {
      setError("Could not read that image. Try another file.")
    } finally {
      setProcessingImage(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setJustSaved(false)

    if (draft.name.trim().length < 2) {
      setError("Please enter your full name.")
      return
    }

    if (
      draft.image.trim().length > 0 &&
      !draft.image.startsWith("data:") &&
      isInvalidUrl(draft.image)
    ) {
      setError("The profile photo must be an uploaded image or an http(s) URL.")
      return
    }

    const badUrl = HREF_FIELDS.find(({ key }) =>
      isInvalidUrl(String(draft[key]))
    )

    if (badUrl) {
      setError(`The ${badUrl.label} link must start with http:// or https://`)
      return
    }

    setSaving(true)

    try {
      const result = await updateProfileAction(draft)

      if (!result.ok) {
        setError(result.message)
        return
      }

      setBaseline(draft)
      setJustSaved(true)

      toast.add({
        title: "Profile saved",
        description: "Your recruiter profile and company details are updated.",
        type: "success",
      })

      await refetch()
      onSaved(draft)
      router.refresh()
    } catch (saveError) {
      console.error("Failed to save the recruiter profile:", saveError)
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save your profile. Please try again."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* Form ----------------------------------------------------------- */}
      <form onSubmit={handleSubmit} className="min-w-0 space-y-5" noValidate>
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/[0.07] px-4 py-3 text-[11px] leading-5 text-rose-200"
          >
            <AlertTriangle
              className="mt-0.5 size-3.5 shrink-0"
              aria-hidden="true"
            />
            {error}
          </div>
        ) : null}

        <SectionCard
          icon={UserRound}
          title="Recruiter basics"
          hint="How candidates and teammates see you across Hireloop"
        >
          {/* Photo upload */}
          <div className="flex flex-col gap-4 rounded-xl border border-white/[0.07] bg-[#111118] p-3.5 sm:flex-row sm:items-center">
            {showImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={safeImage}
                alt="Your current profile photo"
                onError={() => setFailedImage(draft.image)}
                className="size-16 shrink-0 rounded-2xl border border-white/10 bg-[#0F0F13] object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-16 shrink-0 items-center justify-center rounded-2xl border text-xl font-semibold",
                  avatarClass(draft.name || email)
                )}
              >
                {(draft.name || email).charAt(0).toUpperCase()}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white">Profile photo</p>
              <p className="mt-0.5 text-[10px] leading-5 text-zinc-500">
                JPG, PNG, or WebP. Resized automatically before saving.
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={processingImage || saving}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-[11px] font-medium text-zinc-200 transition-colors hover:border-[#7C65FF]/40 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                >
                  {processingImage ? (
                    <Loader2
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <ImagePlus className="size-3.5" aria-hidden="true" />
                  )}
                  {processingImage ? "Processing..." : "Upload photo"}
                </button>

                {draft.image ? (
                  <button
                    type="button"
                    onClick={() => {
                      setFailedImage(null)
                      update("image", "")
                    }}
                    disabled={saving}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-[11px] font-medium text-zinc-400 transition-colors hover:border-rose-500/30 hover:text-rose-300 focus-visible:ring-2 focus-visible:ring-rose-500/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Remove
                  </button>
                ) : null}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
              />

              {!draft.image.startsWith("data:") ? (
                <div className="mt-3">
                  <label htmlFor="recruiter-image-url" className={labelClass}>
                    Or paste an image URL
                  </label>
                  <input
                    id="recruiter-image-url"
                    value={draft.image}
                    onChange={(event) => update("image", event.target.value)}
                    maxLength={PROFILE_LIMITS.url}
                    inputMode="url"
                    placeholder="https://example.com/photo.jpg"
                    className={inputClass}
                  />
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="recruiter-name" className={labelClass}>
                Full name
              </label>
              <input
                id="recruiter-name"
                value={draft.name}
                onChange={(event) => update("name", event.target.value)}
                maxLength={PROFILE_LIMITS.name}
                autoComplete="name"
                placeholder="Tariq Hasan"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="recruiter-phone" className={labelClass}>
                Phone <span className="text-zinc-600">(optional)</span>
              </label>
              <input
                id="recruiter-phone"
                value={draft.phone}
                onChange={(event) => update("phone", event.target.value)}
                maxLength={PROFILE_LIMITS.phone}
                autoComplete="tel"
                inputMode="tel"
                placeholder="+880 1XXX XXXXXX"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="recruiter-headline" className={labelClass}>
                Role / Title
              </label>
              <input
                id="recruiter-headline"
                value={draft.headline}
                onChange={(event) => update("headline", event.target.value)}
                maxLength={PROFILE_LIMITS.headline}
                placeholder="Talent Acquisition Lead · Hiring Engineering & Design"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="recruiter-location" className={labelClass}>
                Location
              </label>
              <input
                id="recruiter-location"
                value={draft.location}
                onChange={(event) => update("location", event.target.value)}
                maxLength={PROFILE_LIMITS.location}
                placeholder="Dhaka, Bangladesh"
                className={inputClass}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Building2}
          title="Company information"
          hint="Organization details represented by your account"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="recruiter-company-name" className={labelClass}>
                Company name
              </label>
              <input
                id="recruiter-company-name"
                value={draft.companyName}
                onChange={(event) => update("companyName", event.target.value)}
                maxLength={PROFILE_LIMITS.companyName}
                placeholder="Acme Labs"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="recruiter-industry" className={labelClass}>
                Industry
              </label>
              <input
                id="recruiter-industry"
                value={draft.industry}
                onChange={(event) => update("industry", event.target.value)}
                maxLength={PROFILE_LIMITS.industry}
                placeholder="Software & SaaS"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="recruiter-company-size" className={labelClass}>
                Team size
              </label>
              <input
                id="recruiter-company-size"
                value={draft.companySize}
                onChange={(event) => update("companySize", event.target.value)}
                maxLength={PROFILE_LIMITS.companySize}
                placeholder="11-50 employees"
                className={inputClass}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Sparkles}
          title="About & hiring philosophy"
          hint="Introduce your team and what you look for in candidates"
        >
          <label htmlFor="recruiter-bio" className={labelClass}>
            Bio
          </label>
          <textarea
            id="recruiter-bio"
            value={draft.bio}
            onChange={(event) => update("bio", event.target.value)}
            maxLength={PROFILE_LIMITS.bio}
            rows={5}
            placeholder="We build developer tools with a remote-first engineering team. We value clean code, curiosity, and strong ownership..."
            className={textareaClass}
          />

          <div className="mt-1.5 flex items-center justify-between gap-3 text-[10px] text-zinc-600">
            <span>Share team culture, hiring process, and role focus.</span>
            <span className="shrink-0 tabular-nums">
              {draft.bio.length}/{PROFILE_LIMITS.bio}
            </span>
          </div>
        </SectionCard>

        <SectionCard
          icon={Sparkles}
          title="Hiring focus"
          hint="Separate specialties or departments with commas"
        >
          <label htmlFor="recruiter-skills" className={labelClass}>
            Hiring specialties
          </label>
          <input
            id="recruiter-skills"
            value={draft.skills}
            onChange={(event) => update("skills", event.target.value)}
            maxLength={PROFILE_LIMITS.skills}
            placeholder="Frontend, Backend, Product Design, Internships"
            className={inputClass}
          />

          {focusTags.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {focusTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#7C65FF]/25 bg-[#7C65FF]/10 px-2.5 py-1 text-[10px] font-medium text-[#C3BCFF]"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          <p className="mt-3 text-[10px] text-zinc-600">Quick add</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {HIRING_SUGGESTIONS.filter(
              (tag) =>
                !focusTags.some(
                  (item) => item.toLowerCase() === tag.toLowerCase()
                )
            )
              .slice(0, 6)
              .map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => addTag(tag)}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] text-zinc-400 transition-colors hover:border-[#7C65FF]/40 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none"
                >
                  + {tag}
                </button>
              ))}
          </div>
        </SectionCard>

        <SectionCard
          icon={Link2}
          title="Links"
          hint="Company website, LinkedIn, and careers page"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="recruiter-company-website" className={labelClass}>
                Company website
              </label>
              <input
                id="recruiter-company-website"
                value={draft.companyWebsite}
                onChange={(event) =>
                  update("companyWebsite", event.target.value)
                }
                maxLength={PROFILE_LIMITS.url}
                inputMode="url"
                placeholder="https://company.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="recruiter-linkedin" className={labelClass}>
                LinkedIn
              </label>
              <input
                id="recruiter-linkedin"
                value={draft.linkedinUrl}
                onChange={(event) => update("linkedinUrl", event.target.value)}
                maxLength={PROFILE_LIMITS.url}
                inputMode="url"
                placeholder="https://linkedin.com/in/..."
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="recruiter-portfolio" className={labelClass}>
                Careers page / Showcase link
              </label>
              <input
                id="recruiter-portfolio"
                value={draft.portfolioUrl}
                onChange={(event) => update("portfolioUrl", event.target.value)}
                maxLength={PROFILE_LIMITS.url}
                inputMode="url"
                placeholder="https://company.com/careers"
                className={inputClass}
              />
            </div>
          </div>

          <p className="mt-3 text-[10px] text-zinc-600">
            Only http(s) links are saved. Empty links are hidden from your
            profile.
          </p>
        </SectionCard>

        {/* Save bar ---------------------------------------------------- */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <p
            className={cn(
              "text-[11px]",
              justSaved ? "text-emerald-400" : "text-zinc-500"
            )}
            aria-live="polite"
          >
            {saving
              ? "Saving your profile..."
              : justSaved
                ? "All changes saved."
                : dirty
                  ? "You have unsaved changes."
                  : "Everything is up to date."}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={cancel}
              disabled={saving}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 px-3.5 text-[11px] font-medium text-zinc-400 transition-colors hover:border-white/25 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
            >
              <X className="size-3.5" aria-hidden="true" />
              Cancel
            </button>

            <button
              type="button"
              onClick={reset}
              disabled={!dirty || saving}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white focus-visible:ring-2 focus-visible:ring-[#7C65FF]/60 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>

            <button
              type="submit"
              disabled={saving || !dirty || processingImage}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#7C65FF] px-4 text-[11px] font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-3.5" aria-hidden="true" />
              )}
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </form>

      {/* Preview -------------------------------------------------------- */}
      <aside className="min-w-0 space-y-5 lg:sticky lg:top-6 lg:self-start">
        <section
          aria-label="Profile preview"
          className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
        >
          <div className="relative h-20 overflow-hidden bg-[radial-gradient(ellipse_at_top_left,rgba(124,101,255,0.45),transparent_70%),radial-gradient(ellipse_at_80%_120%,rgba(56,189,248,0.3),transparent_60%)]">
            <div
              aria-hidden="true"
              className="absolute inset-0 [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.08]"
            />
          </div>

          <div className="px-4 pb-4">
            <div className="-mt-7 flex items-end justify-between gap-2">
              {showImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={safeImage}
                  alt=""
                  onError={() => setFailedImage(draft.image)}
                  className="size-14 rounded-2xl border border-white/10 bg-[#0F0F13] object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-14 items-center justify-center rounded-2xl border text-lg font-semibold",
                    avatarClass(draft.name || email)
                  )}
                >
                  {(draft.name || email).charAt(0).toUpperCase()}
                </span>
              )}

              <span className="rounded-full border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 text-[10px] font-medium text-sky-300">
                Recruiter
              </span>
            </div>

            <h2 className="mt-3 truncate text-sm font-semibold text-white">
              {draft.name.trim() || "Your name"}
            </h2>
            <p className="mt-0.5 text-[11px] leading-5 text-zinc-400">
              {draft.headline.trim() ||
                "Your role or title appears here. Let candidates know who you are."}
            </p>

            {draft.companyName.trim() ? (
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-300">
                <Building2 className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{draft.companyName}</span>
              </p>
            ) : null}

            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-500">
              <MapPin className="size-3 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {draft.location.trim() || "Location not set"}
              </span>
            </p>

            {draft.bio.trim() ? (
              <p className="mt-3 line-clamp-4 border-t border-white/[0.06] pt-3 text-[11px] leading-5 text-zinc-400">
                {draft.bio}
              </p>
            ) : null}

            {focusTags.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {focusTags.slice(0, 8).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <section
          aria-label="Profile checklist"
          className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0F0F13]"
        >
          <div className="border-b border-white/[0.06] px-4 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-white">
                Profile checklist
              </h2>
              <span className="text-[11px] font-semibold text-zinc-300">
                {completeness.completed}/{completeness.total}
              </span>
            </div>

            <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7C65FF] to-[#38BDF8] transition-[width] duration-300"
                style={{ width: `${completeness.percent}%` }}
              />
            </div>
          </div>

          <ul className="space-y-2.5 p-4">
            {RECRUITER_PROFILE_CHECKLIST.map(({ key, label }) => {
              const done = String(draft[key] ?? "").trim().length > 0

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

          {completeness.missing.length > 0 ? (
            <p className="border-t border-white/[0.06] px-4 py-3 text-[10px] leading-5 text-zinc-500">
              Missing: {completeness.missing.join(", ")}.
            </p>
          ) : (
            <p className="border-t border-white/[0.06] px-4 py-3 text-[10px] leading-5 text-emerald-400">
              Your recruiter profile is complete. Nice work.
            </p>
          )}
        </section>
      </aside>
    </div>
  )
}
