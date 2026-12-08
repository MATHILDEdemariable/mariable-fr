import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { READ, WRITE, buildGuestNotes, definedOnly, fail, must, ok, resolveWedding, weddingIdInput, withUser } from "../helpers";

const GUEST_COLUMNS = "id, guest_first_name, guest_last_name, guest_email, guest_phone, guest_type, rsvp_status, notes, source";
const rsvpStatus = z.enum(["pending", "confirmed", "declined"]);
const guestType = z.enum(["adult", "child"]);

const listGuests = defineTool({
  name: "list_guests",
  title: "Liste des invités",
  description: "Lister les invités d'un mariage : nom, coordonnées, adulte/enfant, statut RSVP et notes (régime alimentaire, groupe, commentaire).",
  inputSchema: {
    wedding_id: weddingIdInput,
    rsvp_status: rsvpStatus.optional(),
    query: z.string().max(100).regex(/^[\p{L}\p{N}\s'’-]*$/u, "Texte simple uniquement").optional().describe("Prénom ou nom"),
    limit: z.number().int().min(1).max(1000).default(500),
  },
  annotations: READ,
  handler: ({ wedding_id, rsvp_status, query, limit }, ctx) =>
    withUser(ctx, "list_guests", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      let request = db.from("wedding_guest_list").select(GUEST_COLUMNS).eq("wedding_id", wedding.id).order("guest_last_name").limit(limit);
      if (rsvp_status) request = request.eq("rsvp_status", rsvp_status);
      if (query?.trim()) request = request.or(`guest_first_name.ilike.%${query.trim()}%,guest_last_name.ilike.%${query.trim()}%`);
      return ok(must(await request) ?? []);
    }),
});

const addGuests = defineTool({
  name: "add_guests",
  title: "Ajouter des invités",
  description:
    "Ajouter un ou plusieurs invités à la liste d'un mariage (jusqu'à 200 à la fois). Le régime alimentaire, le groupe et le commentaire restent séparés. Les doublons (même prénom et nom) sont ignorés.",
  inputSchema: {
    wedding_id: weddingIdInput,
    guests: z
      .array(
        z.object({
          first_name: z.string().min(1).max(100),
          last_name: z.string().max(100).default(""),
          email: z.string().email().max(255).optional(),
          phone: z.string().max(40).optional(),
          guest_type: guestType.default("adult"),
          rsvp_status: rsvpStatus.default("pending"),
          dietary: z.string().max(200).optional().describe("Régime alimentaire ou allergie"),
          group: z.string().max(100).optional().describe("Groupe, ex. Famille de la mariée"),
          comment: z.string().max(500).optional(),
        }),
      )
      .min(1)
      .max(200),
  },
  annotations: WRITE,
  handler: ({ wedding_id, guests }, ctx) =>
    withUser(ctx, "add_guests", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const existing: { guest_first_name: string; guest_last_name: string }[] =
        must(await db.from("wedding_guest_list").select("guest_first_name, guest_last_name").eq("wedding_id", wedding.id)) ?? [];
      const keyOf = (first: string, last: string) => `${first} ${last}`.trim().toLowerCase();
      const known = new Set(existing.map((guest) => keyOf(guest.guest_first_name, guest.guest_last_name)));
      const records = guests
        .filter((guest) => {
          const key = keyOf(guest.first_name, guest.last_name);
          if (known.has(key)) return false;
          known.add(key);
          return true;
        })
        .map((guest) => ({
          user_id: userId,
          wedding_id: wedding.id,
          guest_first_name: guest.first_name.trim(),
          guest_last_name: guest.last_name.trim(),
          guest_email: guest.email ?? null,
          guest_phone: guest.phone ?? null,
          guest_type: guest.guest_type,
          rsvp_status: guest.rsvp_status,
          notes: buildGuestNotes(guest.dietary, guest.group, guest.comment),
          source: "manual",
        }));
      if (records.length) must(await db.from("wedding_guest_list").insert(records).select("id"));
      return ok({ added: records.length, skipped_duplicates: guests.length - records.length });
    }),
});

const updateGuest = defineTool({
  name: "update_guest",
  title: "Modifier un invité",
  description: "Mettre à jour un invité : statut RSVP, coordonnées, adulte/enfant ou notes (texte complet : régime · Groupe : … · Commentaire : …).",
  inputSchema: {
    guest_id: z.string().uuid().describe("Identifiant de l'invité (list_guests)"),
    guest_first_name: z.string().min(1).max(100).optional(),
    guest_last_name: z.string().max(100).optional(),
    guest_email: z.string().email().max(255).nullable().optional(),
    guest_phone: z.string().max(40).nullable().optional(),
    guest_type: guestType.optional(),
    rsvp_status: rsvpStatus.optional(),
    notes: z.string().max(800).nullable().optional(),
  },
  annotations: WRITE,
  handler: ({ guest_id, ...changes }, ctx) =>
    withUser(ctx, "update_guest", async (db) => {
      const values = definedOnly(changes);
      if (Object.keys(values).length === 0) return fail("Aucune modification fournie.");
      const updated = must(await db.from("wedding_guest_list").update(values).eq("id", guest_id).select(GUEST_COLUMNS));
      if (!updated?.length) return fail("Invité introuvable ou non modifiable.");
      return ok(updated[0]);
    }),
});

export default [listGuests, addGuests, updateGuest];
