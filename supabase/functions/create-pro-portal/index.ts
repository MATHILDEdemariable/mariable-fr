import Stripe from 'https://esm.sh/stripe@14.21.0';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { ownsProSubscription, PRO_PORTAL_FEATURES } from './portalRules.ts';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const BodySchema = z.object({ language: z.enum(['fr', 'en']).default('fr') }).strict();
const RETURN_URL = 'https://mariable.fr/pro/abonnement';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) return jsonResponse({ error: 'Unauthorized' }, 401);
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(authHeader.slice(7));
    const userId = claimsData?.claims?.sub;
    if (claimsError || !userId) return jsonResponse({ error: 'Unauthorized' }, 401);
    const parsedBody = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsedBody.success) return jsonResponse({ error: 'Invalid request' }, 400);

    const { data: profile, error: profileError } = await supabase.from('profiles')
      .select('stripe_subscription_id').eq('id', userId).maybeSingle();
    if (profileError) throw profileError;
    if (!profile?.stripe_subscription_id) return jsonResponse({ error: 'No Stripe subscription' }, 404);
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeKey) throw new Error('Stripe not configured');
    const stripe = new Stripe(stripeKey, { apiVersion: '2023-10-16' });
    const subscription = await stripe.subscriptions.retrieve(profile.stripe_subscription_id);
    // Never trust editable profile Stripe identifiers alone; verify Stripe's own owner metadata.
    if (!ownsProSubscription(subscription, userId)) return jsonResponse({ error: 'Forbidden' }, 403);
    const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;

    // Isolated portal configuration: do not change the account's existing customer portal settings.
    let configurationId: string | undefined;
    for await (const configuration of stripe.billingPortal.configurations.list({ active: true, limit: 100 })) {
      if (configuration.metadata?.mariable_portal === 'pro_cancel_v1') {
        configurationId = configuration.id;
        break;
      }
    }
    if (!configurationId) {
      const configuration = await stripe.billingPortal.configurations.create({
        features: PRO_PORTAL_FEATURES,
        metadata: { mariable_portal: 'pro_cancel_v1' },
        default_return_url: RETURN_URL,
      }, { idempotencyKey: 'mariable-pro-cancel-portal-v1' });
      configurationId = configuration.id;
    }
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      configuration: configurationId,
      return_url: RETURN_URL,
      locale: parsedBody.data.language,
      // Already scheduled/canceled subscriptions open the portal overview instead of another cancellation flow.
      ...(!subscription.cancel_at_period_end && subscription.status !== 'canceled' ? {
        flow_data: {
          type: 'subscription_cancel' as const,
          subscription_cancel: { subscription: subscription.id },
          after_completion: { type: 'redirect' as const, redirect: { return_url: RETURN_URL } },
        },
      } : {}),
    });
    console.log('✅ create-pro-portal: portal opened');
    return jsonResponse({ url: session.url });
  } catch (error) {
    console.error('❌ create-pro-portal failed', error instanceof Error ? error.name : 'Unknown error');
    return jsonResponse({ error: 'Unable to open Stripe portal' }, 500);
  }
});