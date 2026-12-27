import { createClient } from "@supabase/supabase-js";
import { getRequestHeader } from "@tanstack/react-start/server";

const SUPABASE_URL = "https://bgidfcqktsttzlwlumtz.supabase.co";

/**
 * Vérifie le JWT de l'appelant d'une fonction serveur (en-tête Authorization ajouté par
 * attachSupabaseAuth). Retourne un client limité aux droits de l'utilisateur (RLS), ou null.
 */
export async function requireSupabaseUser() {
  const authHeader = getRequestHeader("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) return null;
  const anonKey = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? process.env["SUPABASE_ANON_KEY"] ?? "";
  const supabase = createClient(process.env["SUPABASE_URL"] ?? SUPABASE_URL, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) return null;
  return { user: { id: data.user.id, email: data.user.email ?? undefined }, supabase };
}

/** Lit un flux SSE de l'AI Gateway (API responses) et renvoie le texte final accumulé. */
export async function readGatewayOutputText(body: ReadableStream<Uint8Array>): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let outputText = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const event = JSON.parse(payload) as { type?: string; delta?: string };
        if (event.type === "response.output_text.delta") outputText += event.delta ?? "";
      } catch {
        /* ligne partielle ignorée */
      }
    }
  }
  return outputText;
}
