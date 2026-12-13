import { describe, expect, it } from 'vitest';
import { ownsProSubscription, PRO_PORTAL_FEATURES } from '../../supabase/functions/create-pro-portal/portalRules';

describe('Pro subscription cancellation', () => {
  it('opens only the authenticated owner’s Pro subscription', () => {
    const subscription = { metadata: { type: 'pro_subscription', userId: 'owner' } };
    expect(ownsProSubscription(subscription, 'owner')).toBe(true);
    expect(ownsProSubscription(subscription, 'other-user')).toBe(false);
    expect(ownsProSubscription({ metadata: {} }, 'owner')).toBe(false);
    expect(ownsProSubscription({ metadata: { type: 'ebook', userId: 'owner' } }, 'owner')).toBe(false);
  });
  it('keeps access until the end of the paid period rather than cancelling immediately', () => {
    expect(PRO_PORTAL_FEATURES.subscription_cancel).toEqual({ enabled: true, mode: 'at_period_end' });
  });
});