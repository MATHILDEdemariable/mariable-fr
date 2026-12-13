import { createClient } from 'npm:@supabase/supabase-js@2';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Vrai uniquement si l'appel vient de la base de données (trigger ou tâche planifiée) :
 * public.invoke_internal_function crée un jeton à usage unique, consommé ici.
 */
export async function isInternalCall(req: Request, functionName: string): Promise<boolean> {
  const nonce = req.headers.get('x-internal-nonce') ?? '';
  if (!UUID_PATTERN.test(nonce)) return false;
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { data, error } = await admin.from('internal_call_nonces').delete()
    .eq('id', nonce).eq('function_name', functionName).gte('created_at', since).select('id');
  if (error) console.error('❌ isInternalCall failed:', error.message);
  return (data?.length ?? 0) > 0;
}

export const internalOnlyResponse = () =>
  new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
