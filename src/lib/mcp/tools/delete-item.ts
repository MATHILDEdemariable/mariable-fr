import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { DESTRUCTIVE, fail, must, ok, withUser } from "../helpers";

export const DELETABLE_TABLES = {
  address_book_contact: "pro_address_book",
  guest: "wedding_guest_list",
  budget_expense: "budgets_detail",
  vendor: "vendors_tracking_preprod",
  task: "checklist_mariage_manuel",
  task_template: "pro_task_templates",
  jour_j_step: "coordination_planning",
  jour_j_team_member: "coordination_team",
  seating_assignment: "seating_assignments",
} as const;

const ITEM_TYPES = Object.keys(DELETABLE_TABLES) as [keyof typeof DELETABLE_TABLES, ...(keyof typeof DELETABLE_TABLES)[]];

export default defineTool({
  name: "delete_item",
  title: "Supprimer un élément",
  description:
    "Supprimer définitivement un élément par son identifiant : contact du carnet, invité, ligne de budget, prestataire suivi, tâche, tâche type, étape ou membre du jour J, placement à table. À n'utiliser qu'à la demande explicite de l'utilisateur.",
  inputSchema: {
    item_type: z.enum(ITEM_TYPES),
    item_id: z.string().uuid(),
  },
  annotations: DESTRUCTIVE,
  handler: ({ item_type, item_id }, ctx) =>
    withUser(ctx, "delete_item", async (db) => {
      const deleted = must(await db.from(DELETABLE_TABLES[item_type]).delete().eq("id", item_id).select("id"));
      if (!deleted?.length) return fail("Élément introuvable ou suppression non autorisée.");
      return ok({ deleted: true, item_type, item_id });
    }),
});
