import Stripe from 'stripe'

// Same lazy-init pattern as every other Stripe/Resend/Supabase client in this
// codebase: a bare env-var read throws at module load if it's missing, which
// crashes every function that imports this file, not just the ones that need
// Stripe. The fallback lets the module load; a real call still fails loudly.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'not-configured')

export interface BalanceCheckoutResult {
  url: string
  amount: number
}

interface BookingForBalance {
  id: string
  subtotal: number | null
  amount_paid: number | null
  word_built: string | null
  event_date: string
  customer_email: string
}

/**
 * Creates a Stripe Checkout Session for exactly what's left owed on a
 * confirmed booking. Single source of truth for the remaining-balance math —
 * used by the automated pre-event reminder today, and available to any future
 * "send balance link" admin action — so it can never drift from what the
 * booking record actually says is owed.
 *
 * Returns null when nothing is left to collect (e.g. already paid in full),
 * so callers can treat that as a no-op rather than an error.
 */
export async function createBalanceCheckoutSession(
  booking: BookingForBalance,
): Promise<BalanceCheckoutResult | null> {
  const subtotal = Number(booking.subtotal ?? 0)
  const paid = Number(booking.amount_paid ?? 0)
  const remaining = Math.round((subtotal - paid) * 100) / 100
  if (remaining <= 0) return null

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    customer_email: booking.customer_email,
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: booking.word_built
              ? `Sippi Lights balance — "${booking.word_built.toUpperCase()}"`
              : `Sippi Lights balance — ${booking.event_date}`,
          },
          unit_amount: Math.round(remaining * 100),
        },
        quantity: 1,
      },
    ],
    // payment_type distinguishes this from a deposit session in the webhook —
    // a deposit moves a booking from pending_deposit to confirmed; a balance
    // payment doesn't touch status, it only marks the booking paid in full.
    metadata: { booking_id: booking.id, payment_type: 'balance' },
    success_url: `https://sippilights.com/book/confirmed?booking_id=${booking.id}`,
    cancel_url: 'https://sippilights.com/',
  })

  if (!session.url) return null
  return { url: session.url, amount: remaining }
}
