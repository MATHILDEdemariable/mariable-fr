import { createMiddleware } from "@tanstack/react-start";

// Ajoute le jeton de session Supabase aux appels de fonctions serveur, comme le faisait
// supabase.functions.invoke. Le client est importé à l'appel : rien au chargement du module.
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const { supabase } = await import("@/integrations/supabase/client");
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  return next(accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : {});
});
