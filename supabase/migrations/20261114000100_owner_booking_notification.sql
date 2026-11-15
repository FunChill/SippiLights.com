-- Run before deploying the silent-booking hotfix. Independent owner delivery
-- state lets a retried webhook recover without repeating customer fulfillment.
alter table public.bookings
  add column if not exists owner_notification_email_sent_at timestamptz;
