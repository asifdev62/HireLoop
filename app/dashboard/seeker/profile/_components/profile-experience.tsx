"use client"

import { useState } from "react"

import type { SeekerProfile } from "@/lib/profile"

import { ProfileEditor } from "./profile-editor"
import { ProfileView, type ProfileStats } from "./profile-view"

/**
 * Switches between the read-only profile and the edit form.
 *
 * The page shows the student's information first. Editing only starts when
 * they press "Edit profile", and cancelling throws the draft away.
 */
export function ProfileExperience({
  initialProfile,
  email,
  memberSince,
  stats,
}: {
  initialProfile: SeekerProfile
  email: string
  memberSince: string
  stats: ProfileStats
}) {
  const [profile, setProfile] = useState(initialProfile)
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <div className="mt-5">
        <div className="mb-4">
          <h2 className="text-lg font-semibold tracking-tight text-white">
            Edit your profile
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Update your details and photo, then save. You can cancel any time.
          </p>
        </div>

        <ProfileEditor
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
    <ProfileView
      profile={profile}
      email={email}
      memberSince={memberSince}
      stats={stats}
      onEdit={() => setEditing(true)}
    />
  )
}
