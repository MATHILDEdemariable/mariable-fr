import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { deleteAccountForUser, type DeleteAccountResult } from './deleteAccount.server';

// Suppression autonome : l'identité vient uniquement du jeton vérifié, jamais d'un paramètre.
export const deleteMyAccount = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<DeleteAccountResult> => deleteAccountForUser(context.userId));
