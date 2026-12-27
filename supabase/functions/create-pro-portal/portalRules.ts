// Stripe metadata is written by create-pro-checkout, not accepted from the caller.
export function ownsProSubscription(subscription: {
  metadata: Record<string, string>;
}, userId: string): boolean {
  return subscription.metadata['type'] === 'pro_subscription' && subscription.metadata['userId'] === userId;
}

export const PRO_PORTAL_FEATURES = {
  subscription_cancel: { enabled: true, mode: 'at_period_end' as const },
  payment_method_update: { enabled: true },
  invoice_history: { enabled: true },
};