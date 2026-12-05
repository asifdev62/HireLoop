import "server-only"

import Stripe from "stripe"

let cached: Stripe | null = null

/**
 * Creates the Stripe client on first use.
 *
 * The key is read here instead of at module scope so `next build` can collect
 * page data for routes that import this module without a runtime secret, and a
 * missing key fails the request that needs Stripe instead of the whole build.
 */
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY

  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is required")
  }

  cached ??= new Stripe(key)

  return cached
}
