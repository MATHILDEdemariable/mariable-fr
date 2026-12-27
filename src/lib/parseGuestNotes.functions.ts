import { createServerFn } from "@tanstack/react-start";

export type ParsedGuestNote = { first_name: string; last_name: string; email: string; phone: string; guest_type: "adult" | "child"; notes: string };

// Transforme des notes en vrac en lignes d'invités (prénom, nom, email, téléphone, adulte/enfant, notes)
export const parseGuestNotes = createServerFn({ method: "POST" })
  .inputValidator((input: { noteText: string }) => ({ noteText: input?.noteText }))
  .handler(async ({ data }): Promise<{ guests?: ParsedGuestNote[]; error?: string }> => {
    try {
      const { requireSupabaseUser } = await import("./requireSupabaseUser.server");
      const auth = await requireSupabaseUser();
      if (!auth) return { error: "Unauthorized" };
      const { noteText } = data;
      if (!noteText || typeof noteText !== "string" || noteText.trim().length < 2 || noteText.length > 10000) {
        return { error: "Note vide ou trop longue" };
      }
      const apiKey = process.env["LOVABLE_API_KEY"];
      if (!apiKey) return { error: "LOVABLE_API_KEY not configured" };

      const instructions = `Extrais chaque invité de mariage mentionné dans la note. Une ligne par personne (un couple = 2 lignes, "+2 enfants" = 2 lignes enfants avec prénom si connu).
Champs : first_name, last_name (nom de famille hérité si évident, sinon ""), email, phone, guest_type ("adult" ou "child"), notes (régime, allergie, âge, lien… ou "").
200 invités maximum. Réponds UNIQUEMENT avec un JSON : {"guests":[{"first_name":"","last_name":"","email":"","phone":"","guest_type":"adult","notes":""}]}`;

      const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: "google/gemini-3.8-flash",
          messages: [{ role: "system", content: instructions }, { role: "user", content: noteText }],
          response_format: { type: "json_object" },
        }),
      });
      if (!upstream.ok) {
        const errorText = await upstream.text();
        console.error("❌ AI Gateway error:", upstream.status, errorText);
        return { error: upstream.status === 429 ? "Trop de demandes, réessayez dans un instant." : upstream.status === 402 ? "Crédits IA épuisés." : "Service IA indisponible." };
      }
      const result = (await upstream.json()) as { choices?: { message?: { content?: string } }[] };
      const content = result?.choices?.[0]?.message?.content ?? "";
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return { error: "L'IA n'a trouvé aucun invité." };
      const parsed = JSON.parse(jsonMatch[0]) as { guests?: unknown };
      const clean = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);
      const guests = (Array.isArray(parsed.guests) ? (parsed.guests as Record<string, unknown>[]) : [])
        .slice(0, 200)
        .map((guest): ParsedGuestNote => ({
          first_name: clean(guest["first_name"], 100),
          last_name: clean(guest["last_name"], 100),
          email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(guest["email"], 200)) ? clean(guest["email"], 200) : "",
          phone: clean(guest["phone"], 40),
          guest_type: guest["guest_type"] === "child" ? "child" : "adult",
          notes: clean(guest["notes"], 500),
        }))
        .filter((guest) => guest.first_name || guest.last_name);
      console.log("✅ parse-guest-notes:", guests.length, "guests");
      return { guests };
    } catch (error) {
      console.error("❌ parse-guest-notes failed:", error);
      return { error: (error as Error).message };
    }
  });
