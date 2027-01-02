export const PRO_ONBOARDING_STEPS = ['agency', 'sample', 'vendors', 'guests', 'timeline', 'sharing'] as const;
export type ProOnboardingStep = typeof PRO_ONBOARDING_STEPS[number];
export function completedOnboardingSteps(manual: readonly string[], agencyReady: boolean, hasVendors: boolean): ProOnboardingStep[] {
  return PRO_ONBOARDING_STEPS.filter(step => manual.includes(step) || (step === 'agency' && agencyReady) || (step === 'vendors' && hasVendors));
}
export function shouldShowProWelcome(isPro: boolean, loaded: boolean, welcomeSeen: boolean, completed: number): boolean {
  return isPro && loaded && !welcomeSeen && completed < PRO_ONBOARDING_STEPS.length;
}
