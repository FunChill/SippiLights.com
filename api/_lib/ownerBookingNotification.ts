import { supabaseAdmin } from './supabaseAdmin.js'
import { sendOwnerBookingNotification } from './emails.js'

/** Retryable independently of PDF generation and customer email delivery. */
export async function notifyOwnerOfPaidBooking(bookingId: string): Promise<void> {
  const { data: booking, error } = await supabaseAdmin.from('bookings')
    .select('*').eq('id', bookingId).single()
  if (error || !booking) throw new Error(`Owner alert: could not load booking ${bookingId}`)
  if (!booking.deposit_paid || !['confirmed', 'completed'].includes(booking.status)) return
  if (booking.owner_notification_email_sent_at) return

  await sendOwnerBookingNotification({
    bookingId: booking.id,
    customerName: booking.customer_name, customerPhone: booking.customer_phone,
    customerEmail: booking.customer_email, eventDate: booking.event_date,
    wordBuilt: booking.word_built || (booking.items ?? []).map((item: { character?: string; itemId?: string; qty?: number }) =>
      `${item.character || item.itemId || 'Item'} ×${item.qty ?? 1}`).join(', '),
    subtotal: booking.subtotal, depositDue: booking.deposit_due,
    venueAddress: booking.venue_address,
  })
  const { error: saveError } = await supabaseAdmin.from('bookings')
    .update({ owner_notification_email_sent_at: new Date().toISOString() }).eq('id', bookingId)
  if (saveError) throw new Error(`Owner alert accepted but delivery timestamp could not be saved: ${bookingId}`)
}
