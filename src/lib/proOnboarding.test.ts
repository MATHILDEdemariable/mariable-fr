import { describe, expect, it } from 'vitest';
import { completedOnboardingSteps, shouldShowProWelcome } from './proOnboarding';
describe('Pro onboarding', () => {
  it('automatically recognises a configured agency and an address book', () => {
    expect(completedOnboardingSteps([], true, true)).toEqual(['agency', 'vendors']);
  });
  it('retains manual missions without counting unknown or duplicate steps', () => {
    expect(completedOnboardingSteps(['sample', 'sample', 'sharing', 'unknown'], false, false)).toEqual(['sample', 'sharing']);
  });
  it('does not mark wedding missions done simply because an example was created', () => {
    expect(completedOnboardingSteps([], false, false)).toEqual([]);
  });
  it('shows welcome only on a loaded first professional visit', () => {
    expect(shouldShowProWelcome(true, true, false, 0)).toBe(true);
    expect(shouldShowProWelcome(false, true, false, 0)).toBe(false);
    expect(shouldShowProWelcome(true, false, false, 0)).toBe(false);
  });
  it('never automatically reopens dismissed welcome or completed onboarding', () => {
    expect(shouldShowProWelcome(true, true, true, 0)).toBe(false);
    expect(shouldShowProWelcome(true, true, false, 6)).toBe(false);
  });
});
