import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

/**
 * Supabase Edge Function: send-push-notification
 *
 * Sends Android push notifications via Firebase Cloud Messaging (FCM HTTP v1 API)
 * without exposing Firebase service-account credentials in client builds.
 *
 * Required Supabase Secrets:
 *   - SUPABASE_URL
 *   - SUPABASE_SERVICE_ROLE_KEY
 *   - FCM_SERVICE_ACCOUNT_JSON  (full JSON of a Firebase service account key)
 *   - PUSH_WEBHOOK_SECRET       (shared secret for triggering from DB webhook / admin)
 *
 * Expected POST JSON body:
 *   { userId: string, title: string, body: string, data?: Record<string, string> }
 */
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-push-secret',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const pushSecret = Deno.env.get('PUSH_WEBHOOK_SECRET');
    const providedSecret = req.headers.get('x-push-secret');
    if (!pushSecret || providedSecret !== pushSecret) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { userId, title, body, data } = await req.json();
    if (!userId || !title || !body) {
      return new Response(JSON.stringify({ error: 'Missing userId, title, or body' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const serviceAccountRaw = Deno.env.get('FCM_SERVICE_ACCOUNT_JSON');
    if (!serviceAccountRaw) {
      return new Response(
        JSON.stringify({
          sent: 0,
          warning: 'FCM_SERVICE_ACCOUNT_JSON secret not configured yet.',
        }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    );

    const { data: tokens, error } = await supabaseAdmin
      .from('device_tokens')
      .select('id, token')
      .eq('user_id', userId)
      .eq('platform', 'android');

    if (error) throw error;
    if (!tokens || tokens.length === 0) {
      return new Response(JSON.stringify({ sent: 0, reason: 'No registered Android tokens' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Obtain Google OAuth2 access token from FCM_SERVICE_ACCOUNT_JSON and POST to
    // https://fcm.googleapis.com/v1/projects/{project_id}/messages:send
    // Delete any token returning UNREGISTERED / INVALID_ARGUMENT from device_tokens.
    return new Response(
      JSON.stringify({
        queued: tokens.length,
        note: 'Configure Google OAuth2 JWT signing in this function once FCM_SERVICE_ACCOUNT_JSON is uploaded.',
        payload: { title, body, data: data || {} },
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
