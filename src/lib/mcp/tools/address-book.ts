import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { READ, WRITE, definedOnly, fail, getCoordinationId, must, normalizeInstagram, ok, resolveWedding, weddingIdInput, withUser } from "../helpers";

const CONTACT_COLUMNS = "id, company_name, contact_name, category, email, phone, city, website, instagram, notes, source";

const contactFields = {
  contact_name: z.string().max(200).optional().describe("Nom de la personne"),
  category: z.string().max(100).optional().describe("Métier, ex. Photographe, Fleuriste, Traiteur, DJ"),
  email: z.string().email().max(255).optional(),
  phone: z.string().max(40).optional(),
  city: z.string().max(120).optional(),
  website: z.string().max(300).optional(),
  instagram: z.string().max(120).optional().describe("Compte Instagram (@compte ou lien)"),
  notes: z.string().max(2000).optional(),
};

const listContacts = defineTool({
  name: "list_address_book_contacts",
  title: "Carnet d'adresses pro",
  description: "Rechercher dans le carnet d'adresses du professionnel connecté : société, contact, métier, coordonnées, Instagram.",
  inputSchema: {
    query: z.string().max(100).regex(/^[\p{L}\p{N}\s'’@._-]*$/u, "Texte simple uniquement").optional().describe("Nom de société ou de contact"),
    category: z.string().max(100).optional(),
    limit: z.number().int().min(1).max(200).default(50),
  },
  annotations: READ,
  handler: ({ query, category, limit }, ctx) =>
    withUser(ctx, "list_address_book_contacts", async (db, userId) => {
      let request = db.from("pro_address_book").select(CONTACT_COLUMNS).eq("owner_id", userId).order("company_name").limit(limit);
      if (category) request = request.ilike("category", `%${category}%`);
      if (query?.trim()) request = request.or(`company_name.ilike.%${query.trim()}%,contact_name.ilike.%${query.trim()}%`);
      return ok(must(await request) ?? []);
    }),
});

const addContact = defineTool({
  name: "add_address_book_contact",
  title: "Ajouter au carnet d'adresses",
  description:
    "Ajouter un prestataire ou partenaire au carnet d'adresses du professionnel (par exemple depuis une signature d'e-mail) : société, contact, métier, e-mail, téléphone, ville, site et Instagram.",
  inputSchema: { company_name: z.string().min(1).max(200).describe("Nom de la société ou du prestataire"), ...contactFields },
  annotations: WRITE,
  handler: (input, ctx) =>
    withUser(ctx, "add_address_book_contact", async (db, userId) => {
      const created = must(
        await db
          .from("pro_address_book")
          .insert({
            owner_id: userId,
            company_name: input.company_name.trim(),
            contact_name: input.contact_name?.trim() || null,
            category: input.category?.trim() || "Autre",
            email: input.email ?? null,
            phone: input.phone ?? null,
            city: input.city ?? null,
            website: input.website ?? null,
            instagram: normalizeInstagram(input.instagram),
            notes: input.notes ?? null,
          })
          .select(CONTACT_COLUMNS)
          .single(),
      );
      return ok(created);
    }),
});

const updateContact = defineTool({
  name: "update_address_book_contact",
  title: "Modifier un contact du carnet",
  description: "Mettre à jour un contact du carnet d'adresses (coordonnées, métier, Instagram, notes).",
  inputSchema: { contact_id: z.string().uuid(), company_name: z.string().min(1).max(200).optional(), ...contactFields },
  annotations: WRITE,
  handler: ({ contact_id, instagram, ...changes }, ctx) =>
    withUser(ctx, "update_address_book_contact", async (db) => {
      const values = definedOnly({ ...changes, instagram: instagram === undefined ? undefined : normalizeInstagram(instagram) });
      if (Object.keys(values).length === 0) return fail("Aucune modification fournie.");
      const updated = must(await db.from("pro_address_book").update(values).eq("id", contact_id).select(CONTACT_COLUMNS));
      if (!updated?.length) return fail("Contact introuvable dans votre carnet d'adresses.");
      return ok(updated[0]);
    }),
});

const addContactToJourJ = defineTool({
  name: "add_contact_to_jour_j_team",
  title: "Ajouter un contact du carnet à l'équipe Jour J",
  description:
    "Ajouter un contact du carnet d'adresses à l'équipe du jour J d'un mariage, avec ses coordonnées et son Instagram déjà renseignés.",
  inputSchema: {
    contact_id: z.string().uuid().describe("Identifiant du contact (list_address_book_contacts)"),
    wedding_id: weddingIdInput,
    role: z.string().max(120).optional().describe("Rôle le jour J ; par défaut le métier du contact"),
  },
  annotations: WRITE,
  handler: ({ contact_id, wedding_id, role }, ctx) =>
    withUser(ctx, "add_contact_to_jour_j_team", async (db, userId) => {
      const contact = must(await db.from("pro_address_book").select(CONTACT_COLUMNS).eq("id", contact_id).maybeSingle());
      if (!contact) return fail("Contact introuvable dans votre carnet d'adresses.");
      const wedding = await resolveWedding(db, userId, wedding_id);
      const coordinationId = await getCoordinationId(db, userId, wedding.id, true);
      const name = contact.contact_name ? `${contact.company_name} — ${contact.contact_name}` : contact.company_name;
      const existing = must(await db.from("coordination_team").select("id").eq("coordination_id", coordinationId).ilike("name", name));
      if (existing?.length) return fail(`« ${name} » est déjà dans l'équipe du jour J.`);
      const created = must(
        await db
          .from("coordination_team")
          .insert({
            coordination_id: coordinationId,
            name,
            role: role?.trim() || contact.category || "Autre prestataire",
            type: "vendor",
            email: contact.email,
            phone: contact.phone,
            instagram: normalizeInstagram(contact.instagram),
          })
          .select("id, name, role, type, email, phone, instagram")
          .single(),
      );
      return ok(created);
    }),
});

export default [listContacts, addContact, updateContact, addContactToJourJ];
