"use client"

import { useState } from "react"

import type { SeekerProfile } from "@/lib/profile"

import { RecruiterProfileEditor } from "./recruiter-profile-editor"
import {
  RecruiterProfileView,
  type RecruiterProfileStats,
} from "./recruiter-profile-view"

/**
 * Switches between the read-only recruiter profile and the edit form.
 */
export function RecruiterProfileExperience({
  initialProfile,
  email,
  memberSince,
  isPremium,
  stats,
}: {
  initialProfile: SeekerProfile
  email: string
  memberSince: string
  isPremium: boolean
  stats: RecruiterProfileStats
}) {
  const [profile, setProfile] = useState(initialProfile)
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <div className="mt-5">
        <div className="mb-4">
          <h2 className="text-lg font-semibold tracking-tight text-white">
            Edit recruiter profile
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Update your details, company info, and photo, then save. You can
            cancel any time.
          </p>
        </div>

        <RecruiterProfileEditor
          initialProfile={profile}
          email={email}
          onCancel={() => setEditing(false)}
          onSaved={(next) => {
            setProfile(next)
            setEditing(false)
          }}
        />
      </div>
    )
  }

  return (
    <RecruiterProfileView
      profile={profile}
      email={email}
      memberSince={memberSince}
      isPremium={isPremium}
      stats={stats}
      onEdit={() => setEditing(true)}
    />
  )
}
