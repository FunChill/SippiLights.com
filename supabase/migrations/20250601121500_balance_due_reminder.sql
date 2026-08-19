-- Sippi Lights — balance-due-before-event reminder.
--
-- Balance collection moves from "at delivery" to a reminder BALANCE_DUE_DAYS_BEFORE
-- days out, with a pay-now link (not an auto-charge — no card is stored for
-- later use). balance_stripe_payment_intent_id is kept separate from the
-- existing stripe_payment_intent_id column, which tracks the DEPOSIT payment
-- and is what admin-refund.ts refunds — a booking can have two independent
-- Stripe payments (deposit, then balance), so they need two intents on file.

alter table bookings
  add column if not exists balance_due_reminder_sent_at timestamptz,
  add column if not exists balance_stripe_payment_intent_id text;
