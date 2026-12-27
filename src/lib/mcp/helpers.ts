import type { ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "./supabase";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any;

export const READ = { readOnlyHint: true, idempotentHint: true, openWorldHint: false } as const;
export const WRITE = { readOnlyHint: false, destructiveHint: false, openWorldHint: false } as const;
export const DESTRUCTIVE = { readOnlyHint: false, destructiveHint: true, openWorldHint: false } as const;

export const weddingIdInput = z
  .string()
  .uuid()
  .optional()
  .describe("Identifiant du mariage (voir list_weddings). Optionnel quand le compte n'a qu'un seul mariage.");

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ok = (data: any) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data) }],
  structuredContent: { result: data },
});

export const fail = (message: string) => ({
  content: [{ type: "text" as const, text: message }],
  isError: true,
});

/** Lève l'erreur Supabase (dont les refus RLS) pour qu'elle remonte à l'assistant. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const must = (response: { data: any; error: { message: string } | null }): any => {
  if (response.error) throw new Error(response.error.message);
  return response.data;
};

/** Exécute un outil au nom de l'utilisateur connecté, avec gestion d'erreur commune. */
export async function withUser(
  ctx: ToolContext,
  toolName: string,
  run: (db: Db, userId: string) => Promise<ReturnType<typeof ok> | ReturnType<typeof fail>>,
) {
  if (!ctx.isAuthenticated()) return fail("Non authentifié : connectez votre compte Mariable.");
  const userId = ctx.getUserId();
  if (!userId) return fail("Compte Mariable introuvable.");
  try {
    return await run(supabaseForUser(ctx), userId);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur inattendue";
    console.error(`❌ MCP ${toolName} failed:`, message);
    return fail(`Action impossible : ${message}`);
  }
}

export const normalizeInstagram = (value?: string | null): string | null => {
  const cleaned = (value ?? "")
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?].*$/, "");
  return cleaned || null;
};

/** Retire les clés non fournies pour ne modifier que ce qui est demandé. */
export const definedOnly = (values: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined));

export interface AccessibleWedding {
  id: string;
  title: string | null;
  owner_id: string;
  is_default: boolean | null;
}

/** Choisit le mariage visé parmi ceux accessibles au compte (propriétaire ou invité). */
export function pickWedding(
  weddings: AccessibleWedding[],
  userId: string,
  isProAccount: boolean,
  requestedWeddingId?: string,
): AccessibleWedding {
  if (requestedWeddingId) {
    const requested = weddings.find((wedding) => wedding.id === requestedWeddingId);
    if (!requested) throw new Error("Mariage introuvable ou non accessible. Appelez list_weddings.");
    return requested;
  }
  const firstWedding = weddings[0];
  if (!firstWedding) throw new Error("Aucun mariage sur ce compte. Ouvrez d'abord votre espace Mariable.");
  if (weddings.length === 1) return firstWedding;
  if (!isProAccount) {
    // Un couple invité par son wedding planner travaille sur le mariage partagé
    return (
      weddings.find((wedding) => wedding.owner_id !== userId) ??
      weddings.find((wedding) => wedding.is_default) ??
      firstWedding
    );
  }
  const titles = weddings.map((wedding) => `${wedding.title ?? "Sans titre"} (${wedding.id})`).join(" ; ");
  throw new Error(`Plusieurs mariages : précisez wedding_id. ${titles}`);
}

export async function resolveWedding(db: Db, userId: string, requestedWeddingId?: string) {
  const weddings: AccessibleWedding[] =
    must(
      await db
        .from("weddings")
        .select("id, title, owner_id, is_default")
        .is("archived_at", null)
        .order("created_at", { ascending: true }),
    ) ?? [];
  let isProAccount = false;
  if (!requestedWeddingId && weddings.length > 1) {
    const profile = must(await db.from("profiles").select("account_type").eq("id", userId).maybeSingle());
    isProAccount = profile?.account_type === "b2b";
  }
  return pickWedding(weddings, userId, isProAccount, requestedWeddingId);
}

/** Espace Jour J du mariage ; créé à la première écriture comme dans l'application. */
export async function getCoordinationId(db: Db, userId: string, weddingId: string, createIfMissing: boolean) {
  const existing = must(
    await db
      .from("wedding_coordination")
      .select("id")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false })
      .limit(1),
  );
  if (existing?.length) return existing[0].id as string;
  if (!createIfMissing) return null;
  const created = must(
    await db
      .from("wedding_coordination")
      .insert({ user_id: userId, wedding_id: weddingId, title: "Mon Mariage", description: "Organisation de mon mariage" })
      .select("id")
      .single(),
  );
  return created.id as string;
}

/** Plan de table du mariage ; créé à la première écriture. */
export async function getSeatingPlanId(db: Db, userId: string, weddingId: string, createIfMissing: boolean) {
  const existing = must(
    await db
      .from("seating_plans")
      .select("id")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false })
      .limit(1),
  );
  if (existing?.length) return existing[0].id as string;
  if (!createIfMissing) return null;
  const created = must(
    await db.from("seating_plans").insert({ user_id: userId, wedding_id: weddingId, name: "Plan de table" }).select("id").single(),
  );
  return created.id as string;
}

/** Notes d'un invité : régime, groupe et commentaire séparés comme dans les imports. */
export const buildGuestNotes = (diet?: string | null, group?: string | null, comment?: string | null) =>
  [diet?.trim(), group?.trim() && `Groupe : ${group.trim()}`, comment?.trim() && `Commentaire : ${comment.trim()}`]
    .filter(Boolean)
    .join(" · ") || null;

/** Reste à payer d'une ligne de budget, comme dans le module Budget. */
export const computeRemaining = (estimated: number, actual: number, deposit: number) =>
  Math.max((actual || estimated) - deposit, 0);
