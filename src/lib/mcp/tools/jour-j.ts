import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { READ, WRITE, definedOnly, fail, getCoordinationId, must, normalizeInstagram, ok, resolveWedding, weddingIdInput, withUser } from "../helpers";

const STEP_COLUMNS = "id, title, description, start_time, duration, event_day, assigned_to, status, position";
const TEAM_COLUMNS = "id, name, role, type, email, phone, instagram, notes";
const timeInput = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Format attendu : HH:MM (24 h)");

/** Liste dédoublonnée de mentions Instagram, prête à coller dans une publication. */
export const buildInstagramTags = (handles: (string | null | undefined)[]) =>
  Array.from(new Set(handles.map((handle) => normalizeInstagram(handle)?.toLowerCase()).filter(Boolean))).map((handle) => `@${handle}`);

const getJourJ = defineTool({
  name: "get_jour_j",
  title: "Déroulé et équipe du jour J",
  description: "Consulter le déroulé du jour J d'un mariage (étapes heure par heure, statut terminé ou non) et l'équipe (personnes et prestataires avec coordonnées et Instagram).",
  inputSchema: { wedding_id: weddingIdInput },
  annotations: READ,
  handler: ({ wedding_id }, ctx) =>
    withUser(ctx, "get_jour_j", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const coordinationId = await getCoordinationId(db, userId, wedding.id, false);
      if (!coordinationId) return ok({ steps: [], team: [] });
      const [steps, team] = await Promise.all([
        db.from("coordination_planning").select(STEP_COLUMNS).eq("coordination_id", coordinationId).eq("category", "jour-m").order("event_day").order("start_time"),
        db.from("coordination_team").select(TEAM_COLUMNS).eq("coordination_id", coordinationId).order("name"),
      ]);
      return ok({ steps: must(steps) ?? [], team: must(team) ?? [] });
    }),
});

const addJourJStep = defineTool({
  name: "add_jour_j_step",
  title: "Ajouter une étape au déroulé",
  description: "Ajouter un moment au déroulé du jour J : heure de début, durée, titre, notes et personnes assignées (identifiants de l'équipe).",
  inputSchema: {
    wedding_id: weddingIdInput,
    title: z.string().min(1).max(200),
    start_time: timeInput.describe("Heure de début, ex. 15:30"),
    duration: z.number().int().min(5).max(720).default(30).describe("Durée en minutes"),
    description: z.string().max(1000).optional(),
    event_day: z.string().max(60).default("Jour J").describe("Journée concernée, ex. « Jour J », « Veille », « Brunch »"),
    assigned_team_member_ids: z.array(z.string().uuid()).max(20).default([]).describe("Identifiants des membres de l'équipe (get_jour_j)"),
  },
  annotations: WRITE,
  handler: ({ wedding_id, title, start_time, duration, description, event_day, assigned_team_member_ids }, ctx) =>
    withUser(ctx, "add_jour_j_step", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const coordinationId = await getCoordinationId(db, userId, wedding.id, true);
      const existing = must(await db.from("coordination_planning").select("id").eq("coordination_id", coordinationId).eq("category", "jour-m")) ?? [];
      const created = must(
        await db
          .from("coordination_planning")
          .insert({
            coordination_id: coordinationId,
            title: title.trim(),
            description: description ?? null,
            start_time,
            duration,
            category: "jour-m",
            priority: "medium",
            position: existing.length,
            event_day,
            assigned_to: assigned_team_member_ids,
          })
          .select(STEP_COLUMNS)
          .single(),
      );
      return ok(created);
    }),
});

const updateJourJStep = defineTool({
  name: "update_jour_j_step",
  title: "Modifier une étape du déroulé",
  description: "Mettre à jour une étape du déroulé du jour J : horaire, durée, titre, notes, personnes assignées, ou la marquer terminée en direct.",
  inputSchema: {
    step_id: z.string().uuid().describe("Identifiant de l'étape (get_jour_j)"),
    title: z.string().min(1).max(200).optional(),
    start_time: timeInput.optional(),
    duration: z.number().int().min(5).max(720).optional(),
    description: z.string().max(1000).nullable().optional(),
    event_day: z.string().max(60).optional(),
    assigned_team_member_ids: z.array(z.string().uuid()).max(20).optional(),
    completed: z.boolean().optional().describe("true = étape terminée, false = à venir"),
  },
  annotations: WRITE,
  handler: ({ step_id, assigned_team_member_ids, completed, ...changes }, ctx) =>
    withUser(ctx, "update_jour_j_step", async (db) => {
      const values = definedOnly({
        ...changes,
        assigned_to: assigned_team_member_ids,
        ...(completed !== undefined
          ? { status: completed ? "completed" : "pending", completed_at: completed ? new Date().toISOString() : null }
          : {}),
      });
      if (Object.keys(values).length === 0) return fail("Aucune modification fournie.");
      const updated = must(await db.from("coordination_planning").update(values).eq("id", step_id).eq("category", "jour-m").select(STEP_COLUMNS));
      if (!updated?.length) return fail("Étape introuvable ou non modifiable.");
      return ok(updated[0]);
    }),
});

const teamFields = {
  role: z.string().min(1).max(120).optional().describe("Rôle, ex. Témoin, Photographe, Maître de cérémonie"),
  type: z.enum(["person", "vendor"]).optional().describe("person = proche ; vendor = prestataire"),
  email: z.string().email().max(255).optional(),
  phone: z.string().max(40).optional(),
  instagram: z.string().max(120).optional().describe("Compte Instagram (@compte ou lien)"),
  notes: z.string().max(1000).optional(),
};

const addTeamMember = defineTool({
  name: "add_jour_j_team_member",
  title: "Ajouter un membre à l'équipe Jour J",
  description: "Ajouter une personne ou un prestataire à l'équipe du jour J : rôle, téléphone, e-mail et Instagram.",
  inputSchema: { wedding_id: weddingIdInput, name: z.string().min(1).max(200), ...teamFields },
  annotations: WRITE,
  handler: ({ wedding_id, name, role, type, email, phone, instagram, notes }, ctx) =>
    withUser(ctx, "add_jour_j_team_member", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const coordinationId = await getCoordinationId(db, userId, wedding.id, true);
      const created = must(
        await db
          .from("coordination_team")
          .insert({
            coordination_id: coordinationId,
            name: name.trim(),
            role: role?.trim() || "Membre",
            type: type ?? "person",
            email: email ?? null,
            phone: phone ?? null,
            instagram: normalizeInstagram(instagram),
            notes: notes ?? null,
          })
          .select(TEAM_COLUMNS)
          .single(),
      );
      return ok(created);
    }),
});

const updateTeamMember = defineTool({
  name: "update_jour_j_team_member",
  title: "Modifier un membre de l'équipe Jour J",
  description: "Mettre à jour un membre de l'équipe du jour J : rôle, coordonnées, Instagram ou notes.",
  inputSchema: { member_id: z.string().uuid().describe("Identifiant du membre (get_jour_j)"), name: z.string().min(1).max(200).optional(), ...teamFields },
  annotations: WRITE,
  handler: ({ member_id, instagram, ...changes }, ctx) =>
    withUser(ctx, "update_jour_j_team_member", async (db) => {
      const values = definedOnly({ ...changes, instagram: instagram === undefined ? undefined : normalizeInstagram(instagram) });
      if (Object.keys(values).length === 0) return fail("Aucune modification fournie.");
      const updated = must(await db.from("coordination_team").update(values).eq("id", member_id).select(TEAM_COLUMNS));
      if (!updated?.length) return fail("Membre introuvable ou non modifiable.");
      return ok(updated[0]);
    }),
});

const getInstagramTags = defineTool({
  name: "get_instagram_tags",
  title: "Comptes Instagram du mariage",
  description:
    "Récupérer en une fois tous les comptes Instagram liés à un mariage (équipe du jour J et prestataires suivis), dédoublonnés et prêts à coller dans une publication.",
  inputSchema: { wedding_id: weddingIdInput },
  annotations: READ,
  handler: ({ wedding_id }, ctx) =>
    withUser(ctx, "get_instagram_tags", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const coordinationId = await getCoordinationId(db, userId, wedding.id, false);
      const [team, vendors] = await Promise.all([
        coordinationId
          ? db.from("coordination_team").select("name, role, instagram").eq("coordination_id", coordinationId).not("instagram", "is", null)
          : Promise.resolve({ data: [], error: null }),
        db.from("vendors_tracking_preprod").select("vendor_name, category, instagram").eq("wedding_id", wedding.id).not("instagram", "is", null),
      ]);
      const teamRows: { name: string; role: string; instagram: string }[] = must(team) ?? [];
      const vendorRows: { vendor_name: string; category: string; instagram: string }[] = must(vendors) ?? [];
      const accounts = [
        ...teamRows.map((row) => ({ name: row.name, role: row.role, instagram: row.instagram })),
        ...vendorRows.map((row) => ({ name: row.vendor_name, role: row.category, instagram: row.instagram })),
      ].filter((row) => normalizeInstagram(row.instagram));
      const tags = buildInstagramTags(accounts.map((row) => row.instagram));
      return ok({ tags, text: tags.join(" "), accounts });
    }),
});

export default [getJourJ, addJourJStep, updateJourJStep, addTeamMember, updateTeamMember, getInstagramTags];
