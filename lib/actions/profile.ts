"use server"

import { revalidatePath } from "next/cache"

import { apiFetch, readApiError, requireSession } from "@/lib/core/server"
import { sanitizeProfile } from "@/lib/profile"

export type UpdateProfileResult = { ok: true } | { ok: false; message: string }

/**
 * Saves the signed-in seeker's profile through the Express API.
 *
 * Only the whitelisted profile keys are sent: `sanitizeProfile` drops
 * everything else, so a crafted request cannot change the role, the email, or
 * the verification state. The API resolves the user id from the same session
 * token, so the identity never comes from the browser.
 */
export async function updateProfileAction(
  input: unknown
): Promise<UpdateProfileResult> {
  const session = await requireSession()

  if (session.user.role !== "seeker") {
    return { ok: false, message: "Only students can edit a student profile" }
  }

  const profile = sanitizeProfile(input)

  if (profile.name.length < 2) {
    return { ok: false, message: "Please enter your full name" }
  }

  try {
    const response = await apiFetch("/users/me/profile", {
      method: "PATCH",
      body: JSON.stringify(profile),
    })

    if (!response.ok) {
      return {
        ok: false,
        message: await readApiError(
          response,
          "Could not save your profile. Please try again."
        ),
      }
    }
  } catch (error) {
    console.error("Failed to update the profile:", error)

    return {
      ok: false,
      message: "Could not save your profile. Please try again.",
    }
  }

  // The dashboard greeting, completeness meter, and profile card all read this
  // record, so refresh both routes instead of only the form.
  revalidatePath("/dashboard/seeker")
  revalidatePath("/dashboard/seeker/profile")

  return { ok: true }
}
