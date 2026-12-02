"use client"

import { useState } from "react"
import { ArrowRight, Loader2 } from "lucide-react"

import { toast } from "@/components/ui/toast"

type CheckoutSessionResponse = {
  url?: string
  error?: string
}

/** Starts the Stripe Checkout for the Seeker Pro plan. */
export function UpgradeButton() {
  const [redirecting, setRedirecting] = useState(false)

  async function handleCheckout() {
    if (redirecting) return

    setRedirecting(true)

    try {
      const response = await fetch("/api/checkout_sessions", {
        method: "POST",
      })

      const data = (await response
        .json()
        .catch(() => ({}))) as CheckoutSessionResponse

      if (!response.ok || !data.url) {
        toast.add({
          title: "Could not start checkout",
          description: data.error ?? "Please try again in a moment.",
          type: "error",
        })

        setRedirecting(false)
        return
      }

      window.location.href = data.url
    } catch {
      setRedirecting(false)

      toast.add({
        title: "Could not start checkout",
        description: "Something went wrong. Please try again.",
        type: "error",
      })
    }
  }

  return (
    <button
      type="button"
      onClick={handleCheckout}
      disabled={redirecting}
      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#7C65FF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#6C5CFF] focus-visible:ring-2 focus-visible:ring-[#C3BCFF] focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
    >
      {redirecting ? (
        <>
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          Redirecting to Stripe...
        </>
      ) : (
        <>
          Upgrade for $20
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </>
      )}
    </button>
  )
}
