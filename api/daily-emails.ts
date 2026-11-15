import { supabaseAdmin } from './_lib/supabaseAdmin.js'
import {
  sendBalanceDueEmail,
  sendInquiryNudgeEmail,
  sendReminderEmail,
  sendThankYouEmail,
} from './_lib/emails.js'
import { createBalanceCheckoutSession } from './_lib/balancePayment.js'
import { BALANCE_DUE_DAYS_BEFORE } from '../src/config/pricing.js'
import { notifyOwnerOfPaidBooking } from './_lib/ownerBookingNotification.js'

interface ApiRequest {
  method?: string
  headers: Record<string, string | string[] | undefined>
}
interface ApiResponse {
  status(code: number): ApiResponse
  json(data: unknown): void
}

/** Days after a saved-but-unconfirmed inquiry before the single nudge fires. */
const INQUIRY_NUDGE_DAYS = 14

function isoDateWithOffset(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

/**
 * Daily Vercel Cron: 3-days-before reminder and 1-day-after thank-you for
 * confirmed bookings. Sent-at columns make each email once-only even if the
 * cron reruns or a day is missed (date filters use <=/>= so a skipped day
 * still catches up on the next run).
 */
export default async function handler(req: ApiRequest, res: ApiResponse) {
  const authHeader = req.headers.authorization
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  let remindersSent = 0
  let thankYousSent = 0
  let nudgesSent = 0
  const errors: string[] = []

  // Recovery for owner-alert outages beyond Stripe's webhook retry window.
  // Kept in the existing once-daily job; no Hobby-incompatible cron added.
  const { data: unnotified, error: alertQueryError } = await supabaseAdmin.from('bookings')
    .select('id').in('status', ['confirmed', 'completed']).eq('deposit_paid', true)
    .is('owner_notification_email_sent_at', null)
    .gte('created_at', new Date(Date.now() - 7 * 86400000).toISOString())
    .order('created_at', { ascending: true }).limit(20)
  if (alertQueryError) errors.push(`owner alert query: ${alertQueryError.message}`)
  for (const booking of unnotified ?? []) {
    try { await notifyOwnerOfPaidBooking(booking.id) }
    catch (err) { errors.push(`owner alert ${booking.id}: ${err instanceof Error ? err.message : 'failed'}`) }
  }

  // Reminders: event within 3 days from today (but not past), not yet reminded.
  const { data: upcoming, error: upcomingError } = await supabaseAdmin
    .from('bookings')
    .select('*')
    .eq('status', 'confirmed')
    .is('reminder_email_sent_at', null)
    .gte('event_date', isoDateWithOffset(0))
    .lte('event_date', isoDateWithOffset(3))

  if (upcomingError) errors.push(`reminder query: ${upcomingError.message}`)

  for (const booking of upcoming ?? []) {
    try {
      await sendReminderEmail({
        customerName: booking.customer_name,
        customerEmail: booking.customer_email,
        eventDate: booking.event_date,
        wordBuilt: booking.word_built,
        subtotal: booking.subtotal,
        depositDue: booking.deposit_due,
        venueAddress: booking.venue_address,
      })
      await supabaseAdmin
        .from('bookings')
        .update({ reminder_email_sent_at: new Date().toISOString() })
        .eq('id', booking.id)
      remindersSent++
    } catch (err) {
      errors.push(`reminder ${booking.id}: ${err instanceof Error ? err.message : 'failed'}`)
    }
  }

  // Thank-yous: event was yesterday or earlier (within a 7-day catch-up
  // window), confirmed or completed, not yet thanked.
  const { data: finished, error: finishedError } = await supabaseAdmin
    .from('bookings')
    .select('*')
    .in('status', ['confirmed', 'completed'])
    .is('thankyou_email_sent_at', null)
    .gte('event_date', isoDateWithOffset(-7))
    .lte('event_date', isoDateWithOffset(-1))

  if (finishedError) errors.push(`thank-you query: ${finishedError.message}`)

  for (const booking of finished ?? []) {
    try {
      await sendThankYouEmail({
        customerName: booking.customer_name,
        customerEmail: booking.customer_email,
        eventDate: booking.event_date,
        wordBuilt: booking.word_built,
        subtotal: booking.subtotal,
        depositDue: booking.deposit_due,
        venueAddress: booking.venue_address,
        feedbackToken: booking.feedback_token,
      })
      await supabaseAdmin
        .from('bookings')
        .update({ thankyou_email_sent_at: new Date().toISOString() })
        .eq('id', booking.id)
      thankYousSent++
    } catch (err) {
      errors.push(`thank-you ${booking.id}: ${err instanceof Error ? err.message : 'failed'}`)
    }
  }

  // Inquiry nudges: saved-but-unconfirmed setups, 14 days old, event still in
  // the future, never nudged before. One nudge only — the sent-at stamp makes
  // that true even if the cron reruns.
  const fourteenDaysAgo = new Date()
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - INQUIRY_NUDGE_DAYS)

  const { data: staleInquiries, error: inquiryError } = await supabaseAdmin
    .from('bookings')
    .select('*')
    .eq('status', 'inquiry')
    .is('inquiry_nudge_sent_at', null)
    .lte('created_at', fourteenDaysAgo.toISOString())
    .gte('event_date', isoDateWithOffset(0))

  if (inquiryError) errors.push(`inquiry nudge query: ${inquiryError.message}`)

  for (const booking of staleInquiries ?? []) {
    try {
      await sendInquiryNudgeEmail({
        customerName: booking.customer_name,
        customerEmail: booking.customer_email,
        eventDate: booking.event_date,
        wordBuilt: booking.word_built,
        subtotal: booking.subtotal,
        depositDue: booking.deposit_due,
        venueAddress: booking.venue_address,
      })
      await supabaseAdmin
        .from('bookings')
        .update({ inquiry_nudge_sent_at: new Date().toISOString() })
        .eq('id', booking.id)
      nudgesSent++
    } catch (err) {
      errors.push(`nudge ${booking.id}: ${err instanceof Error ? err.message : 'failed'}`)
    }
  }

  // Balance-due reminders: confirmed, not already paid in full, never
  // reminded, event within BALANCE_DUE_DAYS_BEFORE days (and not past). The
  // gte/lte window — not an exact-day match — is what makes this safe to
  // catch up on: a booking confirmed with 4 days left is already inside the
  // window and gets its one reminder immediately, same as a missed cron day
  // catches up on the next run. The sent-at stamp is what actually prevents
  // duplicates, not the date match.
  let balanceRemindersSent = 0
  const { data: dueForBalance, error: balanceQueryError } = await supabaseAdmin
    .from('bookings')
    .select('*')
    .eq('status', 'confirmed')
    .eq('paid_in_full', false)
    .is('balance_due_reminder_sent_at', null)
    .gte('event_date', isoDateWithOffset(0))
    .lte('event_date', isoDateWithOffset(BALANCE_DUE_DAYS_BEFORE))

  if (balanceQueryError) errors.push(`balance reminder query: ${balanceQueryError.message}`)

  for (const booking of dueForBalance ?? []) {
    try {
      const session = await createBalanceCheckoutSession({
        id: booking.id,
        subtotal: booking.subtotal,
        amount_paid: booking.amount_paid,
        word_built: booking.word_built,
        event_date: booking.event_date,
        customer_email: booking.customer_email,
      })

      if (session) {
        await sendBalanceDueEmail(
          {
            customerName: booking.customer_name,
            customerEmail: booking.customer_email,
            eventDate: booking.event_date,
            wordBuilt: booking.word_built,
            subtotal: booking.subtotal,
            depositDue: booking.deposit_due,
            venueAddress: booking.venue_address,
          },
          session.url,
          session.amount,
        )
      }
      // Mark sent even when session is null (nothing left owed despite the
      // flag) — otherwise a stale paid_in_full=false would loop on it daily.
      await supabaseAdmin
        .from('bookings')
        .update({ balance_due_reminder_sent_at: new Date().toISOString() })
        .eq('id', booking.id)
      if (session) balanceRemindersSent++
    } catch (err) {
      errors.push(`balance reminder ${booking.id}: ${err instanceof Error ? err.message : 'failed'}`)
    }
  }

  return res
    .status(200)
    .json({ remindersSent, thankYousSent, nudgesSent, balanceRemindersSent, errors })
}
