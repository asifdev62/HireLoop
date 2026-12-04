"use client"

import { useState } from "react"

import type { AdminProfileStats } from "@/lib/admin-types"
import type { SeekerProfile } from "@/lib/profile"

import { AdminProfileEditor } from "./admin-profile-editor"
import { AdminProfileView } from "./admin-profile-view"

/** Switches between the read-only admin profile and the edit form. */
export function AdminProfileExperience({
  initialProfile,
  email,
  memberSince,
  stats,
}: {
  initialProfile: SeekerProfile
  email: string
  memberSince: string
  stats: AdminProfileStats
}) {
  const [profile, setProfile] = useState(initialProfile)
  const [editing, setEditing] = useState(false)

  if (editing) {
    return (
      <AdminProfileEditor
        initialProfile={profile}
        email={email}
        onCancel={() => setEditing(false)}
        onSaved={(nextProfile) => {
          setProfile(nextProfile)
          setEditing(false)
        }}
      />
    )
  }

  return (
    <AdminProfileView
      profile={profile}
      email={email}
      memberSince={memberSince}
      stats={stats}
      onEdit={() => setEditing(true)}
    />
  )
}
