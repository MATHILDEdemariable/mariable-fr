import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { READ, WRITE, definedOnly, fail, getCoordinationId, must, ok, resolveWedding, weddingIdInput, withUser } from "../helpers";

const dateInput = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format attendu : AAAA-MM-JJ");
const PAID_PLANS = ["premium", "pro_premium", "pro_jour_j"];

const listWeddings = defineTool({
  name: "list_weddings",
  title: "Mes mariages",
  description:
    "Lister les mariages accessibles au compte connecté (les siens et ceux partagés avec lui) : titre, date, lieu, nombre d'invités, formule. À appeler en premier pour obtenir un wedding_id.",
  inputSchema: { include_archived: z.boolean().default(false).describe("Inclure les mariages archivés") },
  annotations: READ,
  handler: ({ include_archived }, ctx) =>
    withUser(ctx, "list_weddings", async (db, userId) => {
      let query = db
        .from("weddings")
        .select("id, title, wedding_date, wedding_location, guest_count, prestation_type, owner_id, archived_at")
        .order("wedding_date", { ascending: true, nullsFirst: false });
      if (!include_archived) query = query.is("archived_at", null);
      const weddings = must(await query) ?? [];
      return ok(
        weddings.map((wedding: Record<string, unknown>) => ({
          id: wedding["id"],
          title: wedding["title"],
          wedding_date: wedding["wedding_date"],
          wedding_location: wedding["wedding_location"],
          guest_count: wedding["guest_count"],
          prestation_type: wedding["prestation_type"],
          archived: Boolean(wedding["archived_at"]),
          access: wedding["owner_id"] === userId ? "owner" : "shared",
        })),
      );
    }),
});

const createWedding = defineTool({
  name: "create_wedding",
  title: "Créer un mariage client",
  description:
    "Créer un nouveau mariage client dans l'espace professionnel (réservé aux comptes professionnels). prestation_type : 'organisation' (organisation complète) ou 'jourJ' (coordination du jour J).",
  inputSchema: {
    title: z.string().min(1).max(200).describe("Nom du mariage, ex. « Léa & Hugo »"),
    wedding_date: dateInput.optional(),
    wedding_location: z.string().max(200).optional(),
    guest_count: z.number().int().min(0).max(5000).optional(),
    prestation_type: z.enum(["organisation", "jourJ"]).optional(),
  },
  annotations: WRITE,
  handler: (input, ctx) =>
    withUser(ctx, "create_wedding", async (db, userId) => {
      const profile = must(
        await db.from("profiles").select("account_type, subscription_type, subscription_expires_at").eq("id", userId).maybeSingle(),
      );
      if (profile?.account_type !== "b2b") return fail("La création de mariages est réservée aux comptes professionnels.");
      const hasPaidPlan =
        PAID_PLANS.includes(profile.subscription_type) &&
        (!profile.subscription_expires_at || new Date(profile.subscription_expires_at) > new Date());
      if (!hasPaidPlan) {
        const owned = must(await db.from("weddings").select("id").eq("owner_id", userId).is("archived_at", null)) ?? [];
        if (owned.length >= 1) return fail("Votre formule actuelle ne permet pas d'ajouter un mariage depuis l'assistant : créez-le depuis votre espace pro ou consultez Mon abonnement.");
      }
      const isJourJPlan = profile.subscription_type === "pro_jour_j";
      if (isJourJPlan && input.prestation_type === "organisation") {
        return fail("Votre formule Coordination Jour J permet uniquement des mariages de type 'jourJ'.");
      }
      const created = must(
        await db
          .from("weddings")
          .insert({
            owner_id: userId,
            title: input.title.trim(),
            wedding_date: input.wedding_date ?? null,
            wedding_location: input.wedding_location ?? null,
            guest_count: input.guest_count ?? null,
            prestation_type: input.prestation_type ?? (isJourJPlan ? "jourJ" : "organisation"),
          })
          .select("id, title, wedding_date, wedding_location, guest_count, prestation_type")
          .single(),
      );
      return ok(created);
    }),
});

const updateWedding = defineTool({
  name: "update_wedding",
  title: "Modifier un mariage",
  description: "Modifier le titre, la date, le lieu ou le nombre d'invités d'un mariage.",
  inputSchema: {
    wedding_id: weddingIdInput,
    title: z.string().min(1).max(200).optional(),
    wedding_date: dateInput.nullable().optional(),
    wedding_location: z.string().max(200).nullable().optional(),
    guest_count: z.number().int().min(0).max(5000).nullable().optional(),
  },
  annotations: WRITE,
  handler: ({ wedding_id, ...changes }, ctx) =>
    withUser(ctx, "update_wedding", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const values = definedOnly(changes);
      if (Object.keys(values).length === 0) return fail("Aucune modification fournie.");
      const updated = must(
        await db.from("weddings").update(values).eq("id", wedding.id).select("id, title, wedding_date, wedding_location, guest_count"),
      );
      if (!updated?.length) return fail("Seul le propriétaire du mariage peut le modifier.");
      return ok(updated[0]);
    }),
});

const getWeddingSummary = defineTool({
  name: "get_wedding_summary",
  title: "Synthèse d'un mariage",
  description:
    "Vue d'ensemble d'un mariage : invités par statut RSVP, budget (prévu, réel, payé, reste), avancement de la checklist, prestataires par statut, déroulé et équipe du jour J.",
  inputSchema: { wedding_id: weddingIdInput },
  annotations: READ,
  handler: ({ wedding_id }, ctx) =>
    withUser(ctx, "get_wedding_summary", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const coordinationId = await getCoordinationId(db, userId, wedding.id, false);
      const [details, guests, budget, tasks, vendors, steps, team] = await Promise.all([
        db.from("weddings").select("title, wedding_date, wedding_location, guest_count, prestation_type").eq("id", wedding.id).maybeSingle(),
        db.from("wedding_guest_list").select("rsvp_status").eq("wedding_id", wedding.id),
        db.from("budgets_detail").select("estimated, actual, deposit").eq("wedding_id", wedding.id),
        db.from("checklist_mariage_manuel").select("completed").eq("wedding_id", wedding.id),
        db.from("vendors_tracking_preprod").select("status").eq("wedding_id", wedding.id),
        coordinationId
          ? db.from("coordination_planning").select("status").eq("coordination_id", coordinationId).eq("category", "jour-m")
          : Promise.resolve({ data: [], error: null }),
        coordinationId
          ? db.from("coordination_team").select("id").eq("coordination_id", coordinationId)
          : Promise.resolve({ data: [], error: null }),
      ]);
      const countBy = (rows: Record<string, string | null>[], key: string) =>
        rows.reduce<Record<string, number>>((counts, row) => {
          const value = row[key] ?? "non renseigné";
          counts[value] = (counts[value] ?? 0) + 1;
          return counts;
        }, {});
      const budgetRows: Record<string, number | null>[] = must(budget) ?? [];
      const sum = (key: string) => budgetRows.reduce((total, row) => total + (Number(row[key]) || 0), 0);
      const committed = budgetRows.reduce((total, row) => total + (Number(row["actual"]) || Number(row["estimated"]) || 0), 0);
      const taskRows: { completed: boolean | null }[] = must(tasks) ?? [];
      const stepRows: { status: string | null }[] = must(steps) ?? [];
      const guestRows = must(guests) ?? [];
      return ok({
        wedding: { id: wedding.id, ...(must(details) ?? {}) },
        guests: { total: guestRows.length, by_rsvp_status: countBy(guestRows, "rsvp_status") },
        budget: { estimated: sum("estimated"), actual: sum("actual"), paid: sum("deposit"), remaining: Math.max(committed - sum("deposit"), 0) },
        checklist: { total: taskRows.length, completed: taskRows.filter((task) => task.completed).length },
        vendors: { total: (must(vendors) ?? []).length, by_status: countBy(must(vendors) ?? [], "status") },
        jour_j: {
          steps: stepRows.length,
          steps_completed: stepRows.filter((step) => step.status === "completed").length,
          team_members: (must(team) ?? []).length,
        },
      });
    }),
});

export default [listWeddings, createWedding, updateWedding, getWeddingSummary];
