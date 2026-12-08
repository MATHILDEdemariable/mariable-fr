import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { READ, WRITE, definedOnly, fail, must, normalizeInstagram, ok, resolveWedding, weddingIdInput, withUser } from "../helpers";

export const VENDOR_STATUSES = ["à contacter", "contactés", "en attente", "réponse reçue", "à valider", "annuler", "validé"] as const;
const VENDOR_COLUMNS = "id, vendor_name, category, status, email, phone, website, instagram, location, budget, notes, user_notes, source";

const vendorFields = {
  category: z.string().min(1).max(100).optional().describe("Métier, ex. Photographe, Traiteur, Fleuriste"),
  status: z.enum(VENDOR_STATUSES).optional(),
  email: z.string().email().max(255).optional(),
  phone: z.string().max(40).optional(),
  website: z.string().max(300).optional(),
  instagram: z.string().max(120).optional(),
  location: z.string().max(200).optional(),
  budget: z.string().max(100).optional().describe("Budget ou montant du devis, texte libre"),
  notes: z.string().max(2000).optional(),
};

const listVendors = defineTool({
  name: "list_vendors",
  title: "Suivi des prestataires",
  description: `Lister les prestataires suivis pour un mariage, avec leur statut (${VENDOR_STATUSES.join(", ")}) et leurs coordonnées.`,
  inputSchema: { wedding_id: weddingIdInput, status: z.enum(VENDOR_STATUSES).optional() },
  annotations: READ,
  handler: ({ wedding_id, status }, ctx) =>
    withUser(ctx, "list_vendors", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      let request = db.from("vendors_tracking_preprod").select(VENDOR_COLUMNS).eq("wedding_id", wedding.id).order("category");
      if (status) request = request.eq("status", status);
      return ok(must(await request) ?? []);
    }),
});

const addVendor = defineTool({
  name: "add_vendor",
  title: "Ajouter un prestataire au suivi",
  description: "Ajouter un prestataire au suivi d'un mariage avec son métier, son statut et ses coordonnées.",
  inputSchema: { wedding_id: weddingIdInput, vendor_name: z.string().min(1).max(200), ...vendorFields },
  annotations: WRITE,
  handler: ({ wedding_id, vendor_name, instagram, category, status, ...fields }, ctx) =>
    withUser(ctx, "add_vendor", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const created = must(
        await db
          .from("vendors_tracking_preprod")
          .insert({
            user_id: userId,
            wedding_id: wedding.id,
            vendor_name: vendor_name.trim(),
            category: category?.trim() || "Autre",
            status: status ?? "à contacter",
            instagram: normalizeInstagram(instagram),
            source: "personal",
            ...definedOnly(fields),
          })
          .select(VENDOR_COLUMNS)
          .single(),
      );
      return ok(created);
    }),
});

const updateVendor = defineTool({
  name: "update_vendor",
  title: "Modifier un prestataire suivi",
  description: "Mettre à jour un prestataire du suivi : statut (ex. « validé » une fois signé), coordonnées, budget ou notes.",
  inputSchema: { vendor_id: z.string().uuid().describe("Identifiant du prestataire (list_vendors)"), vendor_name: z.string().min(1).max(200).optional(), ...vendorFields },
  annotations: WRITE,
  handler: ({ vendor_id, instagram, ...changes }, ctx) =>
    withUser(ctx, "update_vendor", async (db) => {
      const values = definedOnly({ ...changes, instagram: instagram === undefined ? undefined : normalizeInstagram(instagram) });
      if (Object.keys(values).length === 0) return fail("Aucune modification fournie.");
      const updated = must(await db.from("vendors_tracking_preprod").update(values).eq("id", vendor_id).select(VENDOR_COLUMNS));
      if (!updated?.length) return fail("Prestataire introuvable ou non modifiable.");
      return ok(updated[0]);
    }),
});

export default [listVendors, addVendor, updateVendor];
