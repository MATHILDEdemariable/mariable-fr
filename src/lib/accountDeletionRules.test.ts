import { describe, expect, it } from 'vitest';
import { hasUncancelledProSubscription } from './accountDeletionRules';

const proProfile = { subscription_type: 'pro_premium', subscription_status: 'active', stripe_subscription_id: 'sub_1' };

describe('hasUncancelledProSubscription', () => {
  it('bloque la suppression tant que l’abonnement Pro n’est pas résilié', () => {
    expect(hasUncancelledProSubscription(proProfile, { status: 'active', cancel_at_period_end: false, isOwnedByUser: true })).toBe(true);
  });

  it('autorise la suppression une fois la résiliation confirmée dans Stripe', () => {
    expect(hasUncancelledProSubscription(proProfile, { status: 'active', cancel_at_period_end: true, isOwnedByUser: true })).toBe(false);
    expect(hasUncancelledProSubscription(proProfile, { status: 'canceled', cancel_at_period_end: false, isOwnedByUser: true })).toBe(false);
  });

  it('bloque un abonnement Pro activé hors Stripe', () => {
    expect(hasUncancelledProSubscription({ ...proProfile, stripe_subscription_id: null }, null)).toBe(true);
  });

  it('ne bloque ni un couple, ni un Premium à vie, ni un Pro en essai', () => {
    expect(hasUncancelledProSubscription({ subscription_type: 'premium', subscription_status: 'active', stripe_subscription_id: null }, null)).toBe(false);
    expect(hasUncancelledProSubscription({ subscription_type: null, subscription_status: null, stripe_subscription_id: null }, null)).toBe(false);
    expect(hasUncancelledProSubscription(null, null)).toBe(false);
  });
});
