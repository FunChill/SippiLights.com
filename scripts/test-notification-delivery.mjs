// Authorized incident diagnostic. Sends TEST ONLY messages exclusively to Walt.
// node --env-file=.env.local scripts/test-notification-delivery.mjs --send
import { registerHooks } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
if (!process.argv.includes('--send')) throw new Error('Explicit --send required: this sends real emails to Walt')
registerHooks({ resolve(specifier, context, next) {
  if (specifier.startsWith('.') && specifier.endsWith('.js') && context.parentURL) {
    const candidate = new URL(specifier.replace(/\.js$/, '.ts'), context.parentURL)
    if (existsSync(fileURLToPath(candidate))) return next(candidate.href, context)
  }
  return next(specifier, context)
} })
// Sending domain verified directly through Resend before running this test.
Object.assign(process.env, {
  EMAIL_FROM: 'Sippi Lights <info@sippilights.com>', OWNER_EMAIL: 'info@sippilights.com',
  OWNER_CC_EMAIL: 'waltmaberry3@gmail.com',
})
const { sendOwnerBookingNotification } = await import('../api/_lib/emails.ts')
await sendOwnerBookingNotification({
  bookingId: 'incident-notification-test-2026-11-14',
  customerName: 'TEST ONLY — no payment or reservation', customerPhone: 'TEST ONLY',
  customerEmail: 'waltmaberry3@gmail.com', eventDate: '2026-12-20',
  wordBuilt: 'TEST ONLY 16', subtotal: 0, depositDue: 0, venueAddress: 'TEST ONLY — incident diagnostic',
})
console.log('New owner-booking alert function: provider accepted TEST ONLY message')

const inquiry = await fetch('https://www.sippilights.com/api/save-inquiry', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customerName: 'TEST ONLY — notification incident 2026-11-14', customerPhone: '6018132464',
    customerEmail: 'waltmaberry3@gmail.com', eventDate: '2026-12-20',
    eventType: 'TEST ONLY', wordBuilt: 'TEST16',
    items: [...'TEST16'].map(character => ({ character, finish: 'white', qty: 1 })),
    notes: 'TEST ONLY: authorized notification incident diagnostic; no reservation, no payment.',
  }), signal: AbortSignal.timeout(25000),
})
console.log('Production saved-inquiry test:', inquiry.status, await inquiry.text())

await new Promise(resolve => setTimeout(resolve, 2500))
const result = await fetch('https://api.resend.com/emails?limit=8', {
  headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
})
const log = await result.json()
console.log('Provider delivery evidence:', JSON.stringify((log.data ?? []).map(email => ({
  id: email.id, subject: email.subject, to: email.to, cc: email.cc, last_event: email.last_event,
}))))
