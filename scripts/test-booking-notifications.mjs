// Offline regression tests: no real bookings, payments, or messages.
// Run: node scripts/test-booking-notifications.mjs
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Readable } from 'node:stream'
import Stripe from 'stripe'

registerHooks({ resolve(specifier, context, next) {
  if (specifier.startsWith('.') && specifier.endsWith('.js') && context.parentURL) {
    const candidate = new URL(specifier.replace(/\.js$/, '.ts'), context.parentURL)
    if (existsSync(fileURLToPath(candidate))) return next(candidate.href, context)
  }
  return next(specifier, context)
} })

Object.assign(process.env, {
  VITE_SUPABASE_URL: 'https://incident-test.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'fixture-key',
  STRIPE_SECRET_KEY: 'sk_test_fixture', STRIPE_WEBHOOK_SECRET: 'whsec_fixture',
  RESEND_API_KEY: 're_fixture', EMAIL_FROM: 'Sippi Lights <info@sippilights.com>',
  OWNER_EMAIL: 'info@sippilights.com', OWNER_CC_EMAIL: 'waltmaberry3@gmail.com',
})
const booking = {
  id: 'fixture-booking', status: 'pending_deposit', deposit_paid: false,
  customer_name: 'TEST <Customer>', customer_email: 'fixture@example.test', customer_phone: '0000000000',
  event_date: '2026-12-20', word_built: 'SWEET 16', subtotal: 490, deposit_due: 123,
  venue_address: 'Test venue', agreement_accepted_at: '2026-11-14T12:00:00Z',
  owner_notification_email_sent_at: null,
}
let rejectOwner = false
let rejectAll = false
let ownerAttempts = 0
let customerAttempts = 0
const replies = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(String(input))
  if (url.hostname === 'incident-test.supabase.co' && url.pathname.startsWith('/storage/')) return replies({ Key: 'fixture-booking.pdf' })
  const body = init.body ? JSON.parse(init.body) : {}
  if (url.hostname === 'api.resend.com') {
    const owner = body.subject?.startsWith('NEW BOOKING')
    if (owner) {
      ownerAttempts++
      assert.equal(body.subject, 'NEW BOOKING — 2026-12-20 — SWEET 16 — TEST <Customer>')
      assert(!body.html.includes('TEST <Customer>'))
      assert.equal(new Headers(init.headers).get('idempotency-key'), 'owner-booking/fixture-booking')
    } else customerAttempts++
    return (rejectAll || (owner && rejectOwner))
      ? replies({ name: 'validation_error', message: 'Fixture provider rejection' }, 403)
      : replies({ id: 'fixture-email-id' })
  }
  if (url.hostname === 'incident-test.supabase.co') {
    if (url.pathname.startsWith('/storage/')) return replies({ Key: 'fixture-booking.pdf' })
    if (url.pathname === '/rest/v1/bookings') {
      if (init.method === 'PATCH') {
        const statusFilter = url.searchParams.get('status')
        if (statusFilter && statusFilter !== `eq.${booking.status}`) return replies([])
        Object.assign(booking, body)
        return replies([booking])
      }
      return replies(booking)
    }
  }
  throw new Error(`Unexpected network access blocked: ${url.origin}${url.pathname}`)
}

const emails = await import('../api/_lib/emails.ts')
const notifyInquiry = (await import('../api/notify-inquiry.ts')).default
const webhook = (await import('../api/stripe-webhook.ts')).default
const res = () => ({ code: 0, body: undefined, status(code) { this.code = code; return this }, json(body) { this.body = body }, send(body) { this.body = body } })

rejectAll = true
await assert.rejects(emails.sendOwnerInquiryNotification('TEST'), /Resend rejected email/)
const failedInquiry = res()
await notifyInquiry({ method: 'POST', body: { customerName: 'TEST', customerEmail: 'fixture@example.test' } }, failedInquiry)
assert.equal(failedInquiry.code, 502)
assert.equal(failedInquiry.body.owner_notified, false)
rejectAll = false
const goodInquiry = res()
await notifyInquiry({ method: 'POST', body: { customerName: 'TEST', customerEmail: 'fixture@example.test' } }, goodInquiry)
assert.equal(goodInquiry.code, 200)
assert.equal(goodInquiry.body.owner_notified, true)
console.log('PASS: rejected Resend responses throw; inquiry failures are visible; success reports owner notified')

async function deliver(paymentStatus = 'paid') {
  const payload = JSON.stringify({ id: 'evt_fixture', object: 'event', type: 'checkout.session.completed', data: { object: {
    id: 'cs_test_fixture', metadata: { booking_id: booking.id }, payment_status: paymentStatus,
    payment_intent: 'pi_fixture', amount_total: 12300,
  } } })
  const request = Readable.from([Buffer.from(payload)])
  request.method = 'POST'
  request.headers = { 'stripe-signature': new Stripe('sk_test_fixture').webhooks.generateTestHeaderString({ payload, secret: 'whsec_fixture' }) }
  const response = res()
  await webhook(request, response)
  return response
}
assert.equal((await deliver('unpaid')).code, 200)
assert.equal(booking.status, 'pending_deposit')
assert.equal(ownerAttempts, 0)
rejectOwner = true
assert.equal((await deliver()).code, 500)
assert.equal(booking.status, 'confirmed')
assert.equal(booking.deposit_paid, true)
assert.equal(booking.owner_notification_email_sent_at, null)
const customerCountAfterFirst = customerAttempts
rejectOwner = false
assert.equal((await deliver()).code, 200)
assert(booking.owner_notification_email_sent_at)
assert.equal(ownerAttempts, 2)
assert.equal(customerAttempts, customerCountAfterFirst)
assert.equal((await deliver()).code, 200)
assert.equal(ownerAttempts, 2)
console.log('PASS: signed paid event confirms booking; owner failure returns 500; replay recovers; duplicates do not resend')
booking.status = 'cancelled'
booking.owner_notification_email_sent_at = null
assert.equal((await deliver()).code, 200)
assert.equal(ownerAttempts, 2)
console.log('PASS: cancelled bookings are not resurrected or announced')
