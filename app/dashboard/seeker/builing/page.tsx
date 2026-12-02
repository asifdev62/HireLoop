import { redirect } from "next/navigation"

/**
 * This route is a common typo of /dashboard/seeker/billing. Keep it working
 * by sending visitors to the real page instead of showing an empty shell.
 */
export default function BuilingPage() {
  redirect("/dashboard/seeker/billing")
}
