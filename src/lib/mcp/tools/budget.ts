import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { READ, WRITE, computeRemaining, fail, must, ok, resolveWedding, weddingIdInput, withUser } from "../helpers";

export const BUDGET_CATEGORY_NAMES = [
  "Lieu de réception",
  "Traiteur & Boissons",
  "Tenues & Accessoires",
  "Décoration & Fleurs",
  "Photo & Vidéo",
  "Musique & Animation",
  "Transport",
  "Papeterie",
  "Cadeaux",
  "Divers",
] as const;

const BUDGET_COLUMNS = "id, category_name, item_name, quantity, unit_price, estimated, actual, deposit, remaining, payment_note, payment_schedule";
const amount = z.number().min(0).max(10_000_000);

const getBudget = defineTool({
  name: "get_budget",
  title: "Budget du mariage",
  description: "Consulter le budget détaillé d'un mariage : lignes par catégorie (prévu, réel, acompte payé, reste à payer) et totaux.",
  inputSchema: { wedding_id: weddingIdInput },
  annotations: READ,
  handler: ({ wedding_id }, ctx) =>
    withUser(ctx, "get_budget", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const lines: Record<string, unknown>[] =
        must(await db.from("budgets_detail").select(BUDGET_COLUMNS).eq("wedding_id", wedding.id).order("category_name")) ?? [];
      const sum = (key: string) => lines.reduce((total, line) => total + (Number(line[key]) || 0), 0);
      const committed = lines.reduce((total, line) => total + (Number(line["actual"]) || Number(line["estimated"]) || 0), 0);
      return ok({
        totals: { estimated: sum("estimated"), actual: sum("actual"), paid: sum("deposit"), remaining: Math.max(committed - sum("deposit"), 0) },
        lines,
      });
    }),
});

const addBudgetExpense = defineTool({
  name: "add_budget_expense",
  title: "Ajouter une dépense au budget",
  description: `Ajouter une ligne au budget d'un mariage (par exemple depuis un devis). Catégories : ${BUDGET_CATEGORY_NAMES.join(", ")}. Montants en euros.`,
  inputSchema: {
    wedding_id: weddingIdInput,
    category_name: z.enum(BUDGET_CATEGORY_NAMES),
    item_name: z.string().min(1).max(200).describe("Libellé, ex. « Traiteur — Maison Durand »"),
    estimated: amount.describe("Montant prévu (devis)"),
    actual: amount.default(0).describe("Montant réel facturé, 0 si inconnu"),
    deposit: amount.default(0).describe("Acompte déjà payé"),
    payment_note: z.string().max(500).optional(),
  },
  annotations: WRITE,
  handler: ({ wedding_id, category_name, item_name, estimated, actual, deposit, payment_note }, ctx) =>
    withUser(ctx, "add_budget_expense", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const created = must(
        await db
          .from("budgets_detail")
          .insert({
            user_id: userId,
            wedding_id: wedding.id,
            category_name,
            item_id: crypto.randomUUID(),
            item_name: item_name.trim(),
            estimated,
            actual,
            deposit,
            unit_price: estimated,
            quantity: 1,
            remaining: computeRemaining(estimated, actual, deposit),
            payment_note: payment_note ?? null,
          })
          .select(BUDGET_COLUMNS)
          .single(),
      );
      return ok(created);
    }),
});

const updateBudgetExpense = defineTool({
  name: "update_budget_expense",
  title: "Modifier une dépense du budget",
  description:
    "Mettre à jour une ligne du budget : libellé, montant prévu, montant réel, acompte payé (total cumulé) ou note de paiement. Le reste à payer est recalculé.",
  inputSchema: {
    expense_id: z.string().uuid().describe("Identifiant de la ligne (get_budget)"),
    item_name: z.string().min(1).max(200).optional(),
    estimated: amount.optional(),
    actual: amount.optional(),
    deposit: amount.optional().describe("Total des acomptes payés"),
    payment_note: z.string().max(500).nullable().optional(),
  },
  annotations: WRITE,
  handler: ({ expense_id, item_name, estimated, actual, deposit, payment_note }, ctx) =>
    withUser(ctx, "update_budget_expense", async (db) => {
      const line = must(await db.from("budgets_detail").select(BUDGET_COLUMNS).eq("id", expense_id).maybeSingle());
      if (!line) return fail("Ligne de budget introuvable.");
      if (deposit !== undefined && line.payment_schedule?.installments?.length) {
        return fail("Cette ligne a un échéancier : cochez l'acompte payé dans l'échéancier du Budget dans Mariable.");
      }
      const next = {
        estimated: estimated ?? (Number(line.estimated) || 0),
        actual: actual ?? (Number(line.actual) || 0),
        deposit: deposit ?? (Number(line.deposit) || 0),
      };
      const updated = must(
        await db
          .from("budgets_detail")
          .update({
            ...next,
            ...(estimated !== undefined && Number(line.quantity ?? 1) === 1 ? { unit_price: estimated } : {}),
            ...(item_name !== undefined ? { item_name: item_name.trim() } : {}),
            ...(payment_note !== undefined ? { payment_note } : {}),
            remaining: computeRemaining(next.estimated, next.actual, next.deposit),
          })
          .eq("id", expense_id)
          .select(BUDGET_COLUMNS),
      );
      if (!updated?.length) return fail("Ligne de budget non modifiable.");
      return ok(updated[0]);
    }),
});

export default [getBudget, addBudgetExpense, updateBudgetExpense];
