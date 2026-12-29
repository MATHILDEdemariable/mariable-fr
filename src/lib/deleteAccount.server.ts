import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { hasUncancelledProSubscription, type AccountDeletionStripeSubscription } from './accountDeletionRules';

export type DeleteAccountResult =
  | { ok: true }
  | { ok: false; reason: 'subscription_active' | 'admin_account' | 'failed' };

type StoredFile = { bucket: string; name: string };

async function readStripeSubscription(subscriptionId: string, userId: string): Promise<AccountDeletionStripeSubscription | null> {
  const stripeKey = process.env['STRIPE_SECRET_KEY'];
  if (!stripeKey) throw new Error('Stripe not configured');
  const response = await fetch(`https://api.stripe.com/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    headers: { Authorization: `Bearer ${stripeKey}` },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Stripe lookup failed (${response.status})`);
  const subscription = (await response.json()) as { status?: string; cancel_at_period_end?: boolean; metadata?: Record<string, string> };
  return {
    status: subscription.status ?? '',
    cancel_at_period_end: subscription.cancel_at_period_end === true,
    // Même règle que create-pro-portal : l'identifiant du profil seul n'est pas une preuve
    isOwnedByUser: subscription.metadata?.['type'] === 'pro_subscription' && subscription.metadata?.['userId'] === userId,
  };
}

/** Supprime définitivement le compte de l'appelant déjà authentifié (userId issu du jeton vérifié). */
export async function deleteAccountForUser(userId: string): Promise<DeleteAccountResult> {
  console.log('🚀 deleteAccount started');
  try {
    const { data: profile, error: profileError } = await supabaseAdmin.from('profiles')
      .select('subscription_type, subscription_status, stripe_subscription_id').eq('id', userId).maybeSingle();
    if (profileError) throw profileError;

    const stripeSubscription = profile?.stripe_subscription_id
      ? await readStripeSubscription(profile.stripe_subscription_id, userId)
      : null;
    if (hasUncancelledProSubscription(profile ?? null, stripeSubscription)) {
      return { ok: false, reason: 'subscription_active' };
    }

    const { data: files, error: dataError } = await (supabaseAdmin as unknown as {
      rpc: (name: string, args: { _user_id: string }) => Promise<{ data: unknown; error: { message: string } | null }>;
    }).rpc('delete_account_data', { _user_id: userId });
    if (dataError) {
      if (dataError.message.includes('ADMIN_ACCOUNT')) return { ok: false, reason: 'admin_account' };
      throw new Error(dataError.message);
    }

    // Fichiers déposés par le compte : au mieux, sans bloquer la suppression
    const filesByBucket = new Map<string, string[]>();
    for (const file of (Array.isArray(files) ? files : []) as StoredFile[]) {
      if (!file?.bucket || !file?.name) continue;
      filesByBucket.set(file.bucket, [...(filesByBucket.get(file.bucket) ?? []), file.name]);
    }
    for (const [bucket, names] of filesByBucket) {
      const { error: storageError } = await supabaseAdmin.storage.from(bucket).remove(names);
      if (storageError) console.error('❌ deleteAccount: file cleanup failed', bucket);
    }

    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (deleteError) throw deleteError;
    console.log('✅ deleteAccount completed');
    return { ok: true };
  } catch (error) {
    console.error('❌ deleteAccount failed', error instanceof Error ? error.message : 'Unknown error');
    return { ok: false, reason: 'failed' };
  }
}
