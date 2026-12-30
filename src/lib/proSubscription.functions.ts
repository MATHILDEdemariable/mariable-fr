import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { readProSubscriptionDetails, type ProSubscriptionDetails } from './proSubscription.server';

export const getMyProSubscription = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ details: ProSubscriptionDetails | null; error: boolean }> => {
    setResponseHeader('Cache-Control', 'private, no-store');
    try {
      const { data: profile, error } = await context.supabase.from('profiles')
        .select('stripe_subscription_id').eq('id', context.userId).maybeSingle();
      if (error) throw error;
      if (!profile?.stripe_subscription_id) return { details: null, error: false };
      return { details: await readProSubscriptionDetails(profile.stripe_subscription_id, context.userId), error: false };
    } catch {
      console.error('❌ getMyProSubscription: subscription lookup failed');
      return { details: null, error: true };
    }
  });