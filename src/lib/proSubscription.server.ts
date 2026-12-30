export type ProSubscriptionDetails = {
  interval: string | null;
  periodEnd: string | null;
  startedAt: string | null;
  cancellationScheduled: boolean;
};

type StripeSubscription = {
  metadata?: Record<string, string>;
  start_date?: number;
  current_period_end?: number;
  cancel_at_period_end?: boolean;
  cancel_at?: number | null;
  status?: string;
  items?: { data?: { current_period_end?: number; price?: { recurring?: { interval?: string } | null } }[] };
};

// Profile identifiers alone are not proof of ownership; Stripe's metadata is authoritative.
export function extractProSubscriptionDetails(subscription: StripeSubscription, userId: string): ProSubscriptionDetails {
  if (subscription.metadata?.['type'] !== 'pro_subscription' || subscription.metadata?.['userId'] !== userId) {
    throw new Error('Forbidden');
  }
  const item = subscription.items?.data?.[0];
  const cancellationScheduled = subscription.cancel_at_period_end === true || !!subscription.cancel_at || subscription.status === 'canceled';
  const periodEnd = subscription.cancel_at || subscription.current_period_end || item?.current_period_end;
  return {
    interval: item?.price?.recurring?.interval ?? null,
    periodEnd: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    startedAt: subscription.start_date ? new Date(subscription.start_date * 1000).toISOString() : null,
    cancellationScheduled,
  };
}

export async function readProSubscriptionDetails(subscriptionId: string, userId: string): Promise<ProSubscriptionDetails> {
  const stripeKey = process.env['STRIPE_SECRET_KEY'];
  if (!stripeKey) throw new Error('Stripe not configured');
  const response = await fetch(`https://api.stripe.com/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    headers: { Authorization: `Bearer ${stripeKey}` },
  });
  if (!response.ok) throw new Error(`Stripe lookup failed (${response.status})`);
  return extractProSubscriptionDetails(await response.json() as StripeSubscription, userId);
}