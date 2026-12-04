"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  ImagePlus,
  Link2,
  Loader2,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  Trash2,
  UserRound,
  X,
} from "lucide-react"

import { toast } from "@/components/ui/toast"
import { ADMIN_PROFILE_CHECKLIST } from "@/lib/admin-types"
import { adminProfileCompleteness } from "@/lib/admin-format"
import { avatarClass } from "@/lib/application-display"
import { authClient } from "@/lib/auth-client"
import { PROFILE_LIMITS, safeImageUrl, type SeekerProfile } from "@/lib/profile"
import { cn } from "@/lib/utils"

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024
const AVATAR_SIZE = 384

const inputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-[#111118] px-3.5 text-sm text-white placeholder:text-zinc-600 transition-colors focus:border-[#7C65FF]/60 focus:ring-2 focus:ring-[#7C65FF]/15 focus:outline-none"

const textareaClass =
  "min-h-28 w-full resize-y rounded-xl border border-white/10 bg-[#111118] px-3.5 py-2.5 text-sm leading-6 text-white placeholder:text-zinc-600 transition-colors focus:border-[#7C65FF]/60 focus:ring-2 focus:ring-[#7C65FF]/15 focus:outline-none"

const labelClass = "mb-1.5 block text-[11px] font-medium text-zinc-400"

const HREF_FIELDS: { key: keyof SeekerProfile; label: string }[] = [
  { key: "linkedinUrl", label: "LinkedIn" },
  { key: "portfolioUrl", label: "portfolio" },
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

export function AdminProfileEditor({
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
  const [failedImage, setFailedImage] = useState<string | null>(null)

  const completeness = adminProfileCompleteness(draft)
  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline)
  const safeImage = safeImageUrl(draft.image)
  const showImage = safeImage.length > 0 && failedImage !== draft.image

  function update<K extends keyof SeekerProfile>(
    key: K,
    value: SeekerProfile[K]
  ) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function reset() {
    setDraft(baseline)
    setError(null)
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
      const response = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      })
      const payload: unknown = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          payload &&
            typeof payload === "object" &&
            typeof (payload as { message?: unknown }).message === "string"
            ? (payload as { message: string }).message
            : "Could not save your profile."
        )
      }

      const saved =
        payload &&
        typeof payload === "object" &&
        (payload as { profile?: unknown }).profile &&
        typeof (payload as { profile?: unknown }).profile === "object"
          ? ((payload as { profile: SeekerProfile }).profile ?? draft)
          : draft

      setDraft(saved)
      setBaseline(saved)

      toast.add({
        title: "Profile saved",
        description: "Your admin profile is up to date.",
        type: "success",
      })

      await refetch()
      onSaved(saved)
      router.refresh()
    } catch (saveError) {
      console.error("Failed to save the admin profile:", saveError)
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
    <form onSubmit={handleSubmit} className="mt-5" noValidate>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-white">
            Edit admin profile
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Keep your contact details and public-facing information current.
          </p>
        </div>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium",
            dirty
              ? "border-amber-500/20 bg-amber-500/10 text-amber-300"
              : "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              dirty ? "bg-amber-400" : "bg-emerald-400"
            )}
          />
          {dirty ? "Unsaved changes" : "All changes saved"}
        </span>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/[0.07] px-4 py-3 text-[11px] leading-5 text-rose-200"
        >
          <AlertTriangle
            className="mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <SectionCard
            icon={UserRound}
            title="Admin basics"
            hint="How teammates and recruiters see you"
          >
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
                    <label htmlFor="admin-image-url" className={labelClass}>
                      Or paste an image URL
                    </label>
                    <input
                      id="admin-image-url"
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
                <label htmlFor="admin-name" className={labelClass}>
                  Full name
                </label>
                <input
                  id="admin-name"
                  value={draft.name}
                  onChange={(event) => update("name", event.target.value)}
                  maxLength={PROFILE_LIMITS.name}
                  placeholder="Your full name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="admin-phone" className={labelClass}>
                  Phone
                </label>
                <input
                  id="admin-phone"
                  value={draft.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  maxLength={PROFILE_LIMITS.phone}
                  inputMode="tel"
                  placeholder="+880 1XXX XXXXXX"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="admin-headline" className={labelClass}>
                  Headline
                </label>
                <input
                  id="admin-headline"
                  value={draft.headline}
                  onChange={(event) => update("headline", event.target.value)}
                  maxLength={PROFILE_LIMITS.headline}
                  placeholder="Platform operations · Hireloop"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="admin-location" className={labelClass}>
                  Location
                </label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-500"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-location"
                    value={draft.location}
                    onChange={(event) =>
                      update("location", event.target.value)
                    }
                    maxLength={PROFILE_LIMITS.location}
                    placeholder="Dhaka, Bangladesh"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            icon={UserRound}
            title="About you"
            hint="A short intro for the admin workspace"
          >
            <label htmlFor="admin-bio" className={labelClass}>
              Intro
            </label>
            <textarea
              id="admin-bio"
              value={draft.bio}
              onChange={(event) => update("bio", event.target.value)}
              maxLength={PROFILE_LIMITS.bio}
              placeholder="What do you look after on Hireloop?"
              className={textareaClass}
            />
            <p className="mt-1.5 text-right text-[10px] text-zinc-600">
              {draft.bio.length.toLocaleString()} /{" "}
              {PROFILE_LIMITS.bio.toLocaleString()}
            </p>
          </SectionCard>

          <SectionCard
            icon={Link2}
            title="Links"
            hint="Optional profiles teammates can open"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="admin-linkedin" className={labelClass}>
                  LinkedIn
                </label>
                <input
                  id="admin-linkedin"
                  value={draft.linkedinUrl}
                  onChange={(event) =>
                    update("linkedinUrl", event.target.value)
                  }
                  maxLength={PROFILE_LIMITS.url}
                  inputMode="url"
                  placeholder="https://linkedin.com/in/you"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-portfolio" className={labelClass}>
                  Portfolio / Website
                </label>
                <input
                  id="admin-portfolio"
                  value={draft.portfolioUrl}
                  onChange={(event) =>
                    update("portfolioUrl", event.target.value)
                  }
                  maxLength={PROFILE_LIMITS.url}
                  inputMode="url"
                  placeholder="https://your-site.com"
                  className={inputClass}
                />
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Right summary ---------------------------------------------- */}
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
                const done = String(draft[key] ?? "").trim().length > 0

                return (
                  <li
                    key={key}
                    className="flex items-center gap-2.5 text-[11px]"
                  >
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

                    <span
                      className={done ? "text-zinc-400" : "text-zinc-300"}
                    >
                      {label}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="rounded-2xl border border-white/[0.07] bg-[#0F0F13] p-4">
            <span className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-zinc-400">
              <Phone className="size-4" aria-hidden="true" />
            </span>
            <h2 className="mt-2.5 text-xs font-semibold text-white">
              Contact email
            </h2>
            <p className="mt-1 truncate text-[11px] text-zinc-500">{email}</p>
            <p className="mt-2 text-[10px] leading-5 text-zinc-600">
              The email comes from your sign-in account and cannot be changed
              here.
            </p>
          </section>

          <div className="flex flex-col gap-2">
            <button
              type="submit"
              disabled={saving || !dirty}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-3.5" aria-hidden="true" />
              )}
              {saving ? "Saving..." : "Save profile"}
            </button>

            <button
              type="button"
              onClick={reset}
              disabled={!dirty || saving}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/5 hover:text-white disabled:pointer-events-none disabled:opacity-50"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset changes
            </button>

            <button
              type="button"
              onClick={cancel}
              disabled={saving}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-medium text-zinc-500 transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-50"
            >
              <X className="size-3.5" aria-hidden="true" />
              Cancel
            </button>
          </div>
        </aside>
      </div>
    </form>
  )
}
