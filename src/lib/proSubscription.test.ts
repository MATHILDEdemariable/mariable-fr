import { describe, expect, it } from 'vitest';
import { extractProSubscriptionDetails } from './proSubscription.server';

const annualSubscription = {
  metadata: { type: 'pro_subscription', userId: 'owner' },
  start_date: 1767225600,
  current_period_end: 1798761600,
  items: { data: [{ price: { recurring: { interval: 'year' } } }] },
};

describe('Pro subscription dates', () => {
  it('reads the actual annual renewal and subscription start, not account creation', () => {
    expect(extractProSubscriptionDetails(annualSubscription, 'owner')).toEqual({
      interval: 'year', startedAt: '2026-01-01T00:00:00.000Z',
      periodEnd: '2027-01-01T00:00:00.000Z', cancellationScheduled: false,
    });
  });
  it('identifies scheduled cancellation as an end date', () => {
    const details = extractProSubscriptionDetails({ ...annualSubscription, cancel_at_period_end: true }, 'owner');
    expect(details.cancellationScheduled).toBe(true);
    expect(details.periodEnd).toBe('2027-01-01T00:00:00.000Z');
  });
  it('supports monthly subscriptions and item-level Stripe periods', () => {
    expect(extractProSubscriptionDetails({ metadata: annualSubscription.metadata,
      items: { data: [{ current_period_end: 1798761600, price: { recurring: { interval: 'month' } } }] },
    }, 'owner')).toMatchObject({ interval: 'month', periodEnd: '2027-01-01T00:00:00.000Z' });
  });
  it('refuses another customer subscription', () => {
    expect(() => extractProSubscriptionDetails(annualSubscription, 'other')).toThrow('Forbidden');
    expect(() => extractProSubscriptionDetails({ ...annualSubscription, metadata: { userId: 'owner' } }, 'owner')).toThrow('Forbidden');
  });
  it('never invents unavailable dates', () => {
    expect(extractProSubscriptionDetails({ metadata: annualSubscription.metadata }, 'owner')).toMatchObject({
      periodEnd: null, startedAt: null, interval: null,
    });
  });
});