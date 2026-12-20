import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

/**
 * Stripe Checkout Edge Function — DISABLED while payments are in development.
 *
 * Before re-enabling Stripe in production:
 * 1. Verify the caller's Supabase JWT from the Authorization header.
 * 2. Derive userId and email from the verified auth user (never trust body values).
 * 3. Restrict CORS and whitelist returnUrl origins (prevent open redirects).
 * 4. Reference a server-side Stripe Price ID instead of inline unit_amount.
 */
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  return new Response(
    JSON.stringify({
      error: 'Payments are currently in development. Stripe checkout is disabled.',
    }),
    {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    }
  );
});
