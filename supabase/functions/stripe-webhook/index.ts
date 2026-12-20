import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

/**
 * Stripe Webhook Edge Function — DISABLED while payments are in development.
 *
 * Before re-enabling Stripe in production:
 * 1. Fail closed if STRIPE_WEBHOOK_SECRET or Stripe-Signature header is missing (never fall back to JSON.parse).
 * 2. Verify session.payment_status === 'paid'.
 * 3. Enforce idempotency using event.id / stripe_checkout_id before granting Pro or inserting notifications.
 * 4. Check and log all Supabase update/insert errors.
 */
serve(async () => {
  return new Response(
    JSON.stringify({
      received: false,
      error: 'Payments are currently in development. Stripe webhook is disabled.',
    }),
    {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    }
  );
});
