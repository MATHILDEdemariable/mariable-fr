import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { READ, WRITE, fail, getSeatingPlanId, must, ok, resolveWedding, weddingIdInput, withUser } from "../helpers";

const getSeatingPlan = defineTool({
  name: "get_seating_plan",
  title: "Plan de table",
  description: "Consulter le plan de table d'un mariage : tables (nom, capacité, forme) avec leurs invités et régimes alimentaires, et invités non placés.",
  inputSchema: { wedding_id: weddingIdInput },
  annotations: READ,
  handler: ({ wedding_id }, ctx) =>
    withUser(ctx, "get_seating_plan", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const planId = await getSeatingPlanId(db, userId, wedding.id, false);
      if (!planId) return ok({ tables: [], unassigned: [] });
      const [tablesResponse, assignmentsResponse] = await Promise.all([
        db.from("seating_tables").select("id, table_name, table_number, capacity, shape").eq("seating_plan_id", planId).order("table_number"),
        db.from("seating_assignments").select("id, table_id, guest_name, guest_type, dietary_restrictions, notes").eq("seating_plan_id", planId).order("guest_name"),
      ]);
      const tables: Record<string, unknown>[] = must(tablesResponse) ?? [];
      const assignments: Record<string, unknown>[] = must(assignmentsResponse) ?? [];
      const toGuest = (row: Record<string, unknown>) => ({
        assignment_id: row["id"],
        guest_name: row["guest_name"],
        guest_type: row["guest_type"],
        dietary_restrictions: row["dietary_restrictions"],
        notes: row["notes"],
      });
      return ok({
        tables: tables.map((table) => ({ ...table, guests: assignments.filter((row) => row["table_id"] === table["id"]).map(toGuest) })),
        unassigned: assignments.filter((row) => !row["table_id"]).map(toGuest),
      });
    }),
});

const createSeatingTable = defineTool({
  name: "create_seating_table",
  title: "Créer une table",
  description: "Créer une table dans le plan de table d'un mariage (nom, capacité de 2 à 30, forme).",
  inputSchema: {
    wedding_id: weddingIdInput,
    table_name: z.string().min(1).max(100),
    capacity: z.number().int().min(2).max(30).default(8),
    shape: z.enum(["round", "rectangle", "oval", "standing", "serpentine"]).default("round"),
  },
  annotations: WRITE,
  handler: ({ wedding_id, table_name, capacity, shape }, ctx) =>
    withUser(ctx, "create_seating_table", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const planId = await getSeatingPlanId(db, userId, wedding.id, true);
      const existing: { table_name: string; table_number: number }[] =
        must(await db.from("seating_tables").select("table_name, table_number").eq("seating_plan_id", planId)) ?? [];
      if (existing.some((table) => table.table_name.trim().toLowerCase() === table_name.trim().toLowerCase())) {
        return fail(`La table « ${table_name} » existe déjà.`);
      }
      const nextNumber = existing.reduce((max, table) => Math.max(max, table.table_number), 0) + 1;
      const created = must(
        await db
          .from("seating_tables")
          .insert({
            seating_plan_id: planId,
            table_name: table_name.trim(),
            table_number: nextNumber,
            capacity,
            shape,
            position_x: 120 + ((nextNumber - 1) % 4) * 220,
            position_y: 100 + Math.floor((nextNumber - 1) / 4) * 220,
          })
          .select("id, table_name, table_number, capacity, shape")
          .single(),
      );
      return ok(created);
    }),
});

const assignGuestToTable = defineTool({
  name: "assign_guest_to_table",
  title: "Placer un invité à une table",
  description:
    "Placer ou déplacer un invité dans le plan de table. L'invité est retrouvé par son nom complet (créé dans le plan s'il n'y est pas). Sans table_name, l'invité repasse en « non placé ».",
  inputSchema: {
    wedding_id: weddingIdInput,
    guest_name: z.string().min(1).max(200).describe("Prénom et nom de l'invité"),
    table_name: z.string().max(100).optional().describe("Nom exact de la table (get_seating_plan)"),
    dietary_restrictions: z.string().max(200).optional().describe("Régime alimentaire"),
    guest_type: z.enum(["adult", "child", "vip"]).optional(),
  },
  annotations: WRITE,
  handler: ({ wedding_id, guest_name, table_name, dietary_restrictions, guest_type }, ctx) =>
    withUser(ctx, "assign_guest_to_table", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const planId = await getSeatingPlanId(db, userId, wedding.id, true);
      let tableId: string | null = null;
      if (table_name?.trim()) {
        const tables: { id: string; table_name: string; capacity: number }[] =
          must(await db.from("seating_tables").select("id, table_name, capacity").eq("seating_plan_id", planId)) ?? [];
        const table = tables.find((row) => row.table_name.trim().toLowerCase() === table_name.trim().toLowerCase());
        if (!table) return fail(`Table « ${table_name} » introuvable. Créez-la avec create_seating_table.`);
        const seated = must(await db.from("seating_assignments").select("id").eq("table_id", table.id)) ?? [];
        if (seated.length >= table.capacity) return fail(`La table « ${table.table_name} » est complète (${table.capacity} places).`);
        tableId = table.id;
      }
      const assignments: { id: string; guest_name: string }[] =
        must(await db.from("seating_assignments").select("id, guest_name").eq("seating_plan_id", planId)) ?? [];
      const current = assignments.find((row) => row.guest_name.trim().toLowerCase() === guest_name.trim().toLowerCase());
      const optional = {
        ...(dietary_restrictions !== undefined ? { dietary_restrictions } : {}),
        ...(guest_type ? { guest_type } : {}),
      };
      const saved = current
        ? must(await db.from("seating_assignments").update({ table_id: tableId, ...optional }).eq("id", current.id).select("id, guest_name, table_id, dietary_restrictions"))
        : must(
            await db
              .from("seating_assignments")
              .insert({ seating_plan_id: planId, guest_name: guest_name.trim(), table_id: tableId, guest_type: guest_type ?? "adult", ...optional })
              .select("id, guest_name, table_id, dietary_restrictions"),
          );
      if (!saved?.length) return fail("Placement impossible : droits insuffisants sur ce plan de table.");
      return ok({ ...saved[0], table_name: tableId ? table_name : null });
    }),
});

export default [getSeatingPlan, createSeatingTable, assignGuestToTable];
