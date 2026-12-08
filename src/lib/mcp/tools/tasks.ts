import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { READ, WRITE, fail, must, ok, resolveWedding, weddingIdInput, withUser } from "../helpers";

export const TASK_CATEGORIES = ["invites", "budget", "lieu", "traiteur", "image", "decorations", "jour-j", "tenues", "beaute", "autres"] as const;
const TASK_COLUMNS = "id, title, description, category, completed, status, due_date, responsible";
const dateInput = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format attendu : AAAA-MM-JJ");

const listTasks = defineTool({
  name: "list_tasks",
  title: "Checklist du mariage",
  description: "Lister les tâches de la checklist d'un mariage : titre, catégorie, échéance, responsable, terminée ou non.",
  inputSchema: { wedding_id: weddingIdInput, completed: z.boolean().optional().describe("Filtrer sur les tâches terminées (true) ou à faire (false)") },
  annotations: READ,
  handler: ({ wedding_id, completed }, ctx) =>
    withUser(ctx, "list_tasks", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      let request = db
        .from("checklist_mariage_manuel")
        .select(TASK_COLUMNS)
        .eq("wedding_id", wedding.id)
        .order("due_date", { ascending: true, nullsFirst: false });
      if (completed !== undefined) request = request.eq("completed", completed);
      return ok(must(await request) ?? []);
    }),
});

const addTask = defineTool({
  name: "add_task",
  title: "Ajouter une tâche",
  description: `Ajouter une tâche à la checklist d'un mariage. Catégories : ${TASK_CATEGORIES.join(", ")}.`,
  inputSchema: {
    wedding_id: weddingIdInput,
    title: z.string().min(1).max(200),
    category: z.enum(TASK_CATEGORIES).default("autres"),
    description: z.string().max(1000).optional(),
    due_date: dateInput.optional(),
    responsible: z.string().max(120).optional().describe("Personne en charge"),
  },
  annotations: WRITE,
  handler: ({ wedding_id, title, category, description, due_date, responsible }, ctx) =>
    withUser(ctx, "add_task", async (db, userId) => {
      const wedding = await resolveWedding(db, userId, wedding_id);
      const siblings: { position: number | null }[] =
        must(await db.from("checklist_mariage_manuel").select("position").eq("wedding_id", wedding.id).eq("category", category)) ?? [];
      const created = must(
        await db
          .from("checklist_mariage_manuel")
          .insert({
            user_id: userId,
            wedding_id: wedding.id,
            title: title.trim(),
            category,
            description: description ?? null,
            due_date: due_date ?? null,
            responsible: responsible ?? null,
            status: "pending",
            position: siblings.reduce((max, task) => Math.max(max, task.position ?? -1), -1) + 1,
          })
          .select(TASK_COLUMNS)
          .single(),
      );
      return ok(created);
    }),
});

const updateTask = defineTool({
  name: "update_task",
  title: "Modifier ou cocher une tâche",
  description: "Mettre à jour une tâche de la checklist : la cocher comme terminée (completed), changer son titre, son échéance ou son responsable.",
  inputSchema: {
    task_id: z.string().uuid().describe("Identifiant de la tâche (list_tasks)"),
    completed: z.boolean().optional(),
    title: z.string().min(1).max(200).optional(),
    description: z.string().max(1000).nullable().optional(),
    due_date: dateInput.nullable().optional(),
    responsible: z.string().max(120).nullable().optional(),
  },
  annotations: WRITE,
  handler: ({ task_id, completed, title, description, due_date, responsible }, ctx) =>
    withUser(ctx, "update_task", async (db) => {
      const values = {
        ...(completed !== undefined ? { completed, status: completed ? "completed" : "pending" } : {}),
        ...(title !== undefined ? { title: title.trim() } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(due_date !== undefined ? { due_date } : {}),
        ...(responsible !== undefined ? { responsible } : {}),
      };
      if (Object.keys(values).length === 0) return fail("Aucune modification fournie.");
      const updated = must(await db.from("checklist_mariage_manuel").update(values).eq("id", task_id).select(TASK_COLUMNS));
      if (!updated?.length) return fail("Tâche introuvable ou non modifiable.");
      return ok(updated[0]);
    }),
});

const listTaskTemplates = defineTool({
  name: "list_task_templates",
  title: "Mes tâches habituelles (pro)",
  description: "Lister les tâches types du professionnel (modèles réutilisables) : titre, catégorie, partie prenante, nombre de mois avant le mariage.",
  inputSchema: {},
  annotations: READ,
  handler: (_input, ctx) =>
    withUser(ctx, "list_task_templates", async (db, userId) =>
      ok(
        must(
          await db
            .from("pro_task_templates")
            .select("id, title, category, stakeholder, months_before")
            .eq("owner_id", userId)
            .order("months_before", { ascending: false }),
        ) ?? [],
      ),
    ),
});

const addTaskTemplate = defineTool({
  name: "add_task_template",
  title: "Ajouter une tâche habituelle (pro)",
  description: "Ajouter une tâche type aux modèles du professionnel, réutilisable dans chaque mariage.",
  inputSchema: {
    title: z.string().min(1).max(200),
    category: z.string().max(100).default("Organisation"),
    stakeholder: z.enum(["planner", "couple", "bride", "groom", "parents", "witnesses"]).default("planner").describe("Qui réalise la tâche"),
    months_before: z.number().min(0).max(36).default(1).describe("Nombre de mois avant le mariage"),
  },
  annotations: WRITE,
  handler: (input, ctx) =>
    withUser(ctx, "add_task_template", async (db, userId) =>
      ok(
        must(
          await db
            .from("pro_task_templates")
            .insert({ owner_id: userId, ...input, title: input.title.trim() })
            .select("id, title, category, stakeholder, months_before")
            .single(),
        ),
      ),
    ),
});

export default [listTasks, addTask, updateTask, listTaskTemplates, addTaskTemplate];
