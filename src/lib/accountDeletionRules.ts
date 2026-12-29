// Règle métier : un compte Pro ne se supprime qu'après résiliation de son abonnement.
export type AccountDeletionProfile = {
  subscription_type: string | null;
  subscription_status: string | null;
  stripe_subscription_id: string | null;
};

export type AccountDeletionStripeSubscription = {
  status: string;
  cancel_at_period_end: boolean;
  isOwnedByUser: boolean;
};

const PRO_SUBSCRIPTION_TYPES = ['pro_premium', 'pro_jour_j'];
const ENDED_STRIPE_STATUSES = ['canceled', 'incomplete_expired'];

/** Vrai tant qu'un abonnement Pro n'a pas été résilié (résiliation programmée = résilié). */
export function hasUncancelledProSubscription(
  profile: AccountDeletionProfile | null,
  stripeSubscription: AccountDeletionStripeSubscription | null,
): boolean {
  if (!profile || !PRO_SUBSCRIPTION_TYPES.includes(profile.subscription_type ?? '')) return false;
  if (profile.subscription_status === 'canceled') return false;
  // Abonnement activé hors Stripe (facture, virement) : la résiliation se demande à Mariable
  if (!profile.stripe_subscription_id) return true;
  if (!stripeSubscription || !stripeSubscription.isOwnedByUser) return false;
  if (ENDED_STRIPE_STATUSES.includes(stripeSubscription.status)) return false;
  return !stripeSubscription.cancel_at_period_end;
}
