import { createServerFn } from "@tanstack/react-start";

const MOMENTS = ["Apéritif", "Entrée", "Plat", "Fromage", "Dessert", "Soirée", "Brunch"];
const TYPES = ["Champagne", "Vin blanc", "Vin rouge", "Rosé", "Bière", "Cocktail", "Spiritueux", "Sans alcool"];
const DAYS = ["Jour 1", "Jour 2", "Jour 3"];

export type ParsedDrinkRow = { day?: string; moment?: string; drinkType?: string; drinkName?: string; pairing?: string; quantity?: string; supplier?: string; notes?: string };

// Extrait un plan des boissons depuis une note libre (email traiteur, caviste...)
export const parseDrinksNote = createServerFn({ method: "POST" })
  .inputValidator((input: { note: string }) => ({ note: input?.note }))
  .handler(async ({ data }): Promise<{ rows?: ParsedDrinkRow[]; error?: string }> => {
    try {
      const { requireSupabaseUser } = await import("./requireSupabaseUser.server");
      const auth = await requireSupabaseUser();
      if (!auth) return { error: "Non authentifié" };

      const note = typeof data?.note === "string" ? data.note.trim() : "";
      if (note.length < 5 || note.length > 15000) return { error: "Note invalide (5 à 15 000 caractères)" };

      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env["LOVABLE_API_KEY"]}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: `Tu extrais un plan des boissons de mariage depuis une note libre (email traiteur, caviste...). Une ligne par boisson. day parmi ${DAYS.join(", ")} (Jour 1 par défaut, brunch du lendemain = Jour 2). moment parmi ${MOMENTS.join(", ")} (cocktail/vin d'honneur = Apéritif, soirée dansante = Soirée). drinkType parmi ${TYPES.join(", ")}. N'invente rien : laisse vide ce qui n'est pas mentionné.` },
            { role: "user", content: note },
          ],
          tools: [{
            type: "function",
            function: {
              name: "return_drinks",
              parameters: {
                type: "object",
                properties: {
                  rows: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        day: { type: "string", enum: DAYS }, moment: { type: "string", enum: MOMENTS }, drinkType: { type: "string", enum: TYPES },
                        drinkName: { type: "string" }, pairing: { type: "string" }, quantity: { type: "string" }, supplier: { type: "string" }, notes: { type: "string" },
                      },
                      required: ["day", "moment", "drinkType", "drinkName"],
                    },
                  },
                },
                required: ["rows"],
              },
            },
          }],
          tool_choice: { type: "function", function: { name: "return_drinks" } },
        }),
      });
      if (response.status === 429) return { error: "Trop de demandes, réessayez dans un instant." };
      if (response.status === 402) return { error: "Crédits IA épuisés." };
      if (!response.ok) {
        console.error("❌ AI gateway error:", response.status, await response.text());
        return { error: "Analyse impossible" };
      }
      const result = (await response.json()) as { choices?: { message?: { tool_calls?: { function?: { arguments?: string } }[] } }[] };
      const args = result.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
      const rows = args ? ((JSON.parse(args) as { rows?: ParsedDrinkRow[] }).rows ?? []) : [];
      return { rows };
    } catch (error) {
      console.error("❌ parse-drinks-note failed:", error);
      return { error: "Analyse impossible" };
    }
  });
