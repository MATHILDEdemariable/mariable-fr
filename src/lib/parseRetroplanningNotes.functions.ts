import { createServerFn } from "@tanstack/react-start";

export type ParsedRetroplanningStep = { title: string; date: string; period: string; category: string; note: string; stakeholder: string };

// Transforme une note texte libre en étapes de rétroplanning (titre, date, période, catégorie)
export const parseRetroplanningNotes = createServerFn({ method: "POST" })
  .inputValidator((input: { noteText: string; weddingDate?: string | null | undefined; language?: string | undefined }) => ({
    noteText: input?.noteText,
    weddingDate: input?.weddingDate ?? null,
    language: input?.language ?? "fr",
  }))
  .handler(async ({ data }): Promise<{ steps?: ParsedRetroplanningStep[]; error?: string }> => {
    try {
      const { requireSupabaseUser, readGatewayOutputText } = await import("./requireSupabaseUser.server");
      const auth = await requireSupabaseUser();
      if (!auth) return { error: "Unauthorized" };
      const { noteText, weddingDate: rawWeddingDate, language } = data;
      // Seule une date au format yyyy-MM-dd est injectée dans les instructions du modèle
      const weddingDate = typeof rawWeddingDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawWeddingDate.slice(0, 10)) ? rawWeddingDate.slice(0, 10) : "";
      const isEnglish = language === "en";
      if (!noteText || typeof noteText !== "string" || noteText.trim().length < 3 || noteText.length > 8000) {
        return { error: isEnglish ? "Note is empty or too long" : "Note vide ou trop longue" };
      }
      const apiKey = process.env["LOVABLE_API_KEY"];
      if (!apiKey) return { error: "LOVABLE_API_KEY not configured" };

      const today = new Date().toISOString().slice(0, 10);
      const instructions = `Tu es wedding planner. Transforme la note en étapes de rétroplanning.
Date du jour : ${today}. Date du mariage : ${weddingDate || "inconnue"}.
Pour chaque étape : title (court, verbe d'action), date (yyyy-MM-dd calculée depuis la date du mariage si possible, sinon ""), period (ex. "J-6 mois", "J-2 semaines", "Jour J"), category (ex. Lieu, Traiteur, Photo, Tenue, Invités, Administratif, Déco, Musique), note (détail utile ou ""), stakeholder (qui s'en charge, UNIQUEMENT parmi : planner, couple, bride, groom, parents, witnesses, ou "" si non précisé).
Si la note est vague, propose des étapes réalistes. 30 étapes maximum. Langue de sortie : ${isEnglish ? "anglais" : "français"}.
Réponds UNIQUEMENT avec un JSON : {"steps":[{"title":"","date":"","period":"","category":"","note":"","stakeholder":""}]}`;

      const upstream = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "fetch" },
        body: JSON.stringify({
          model: "openai/gpt-6-astra",
          instructions,
          input: noteText,
          stream: true,
          store: false,
          reasoning: { effort: "low", summary: "auto" },
          include: ["reasoning.encrypted_content"],
        }),
      });

      if (!upstream.ok || !upstream.body) {
        const errorText = await upstream.text();
        console.error("❌ AI Gateway error:", upstream.status, errorText);
        return {
          error: upstream.status === 429
            ? (isEnglish ? "Too many requests, try again shortly." : "Trop de demandes, réessayez dans un instant.")
            : upstream.status === 402
              ? (isEnglish ? "AI credits exhausted." : "Crédits IA épuisés.")
              : (isEnglish ? "AI service unavailable." : "Service IA indisponible."),
        };
      }

      const outputText = await readGatewayOutputText(upstream.body);
      const jsonMatch = outputText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error("❌ No JSON in AI output");
        return { error: isEnglish ? "AI returned no steps." : "L'IA n'a renvoyé aucune étape." };
      }
      const parsed = JSON.parse(jsonMatch[0]) as { steps?: unknown };
      const steps = (Array.isArray(parsed.steps) ? (parsed.steps as Record<string, unknown>[]) : [])
        .slice(0, 30)
        .map((step): ParsedRetroplanningStep => ({
          title: String(step["title"] ?? "").slice(0, 200),
          date: /^\d{4}-\d{2}-\d{2}$/.test(String(step["date"] ?? "")) ? String(step["date"]) : "",
          period: String(step["period"] ?? "").slice(0, 50),
          category: String(step["category"] ?? "").slice(0, 80),
          note: String(step["note"] ?? "").slice(0, 1000),
          stakeholder: ["planner", "couple", "bride", "groom", "parents", "witnesses"].includes(String(step["stakeholder"])) ? String(step["stakeholder"]) : "",
        }))
        .filter((step) => step.title);

      console.log("✅ parse-retroplanning-notes:", steps.length, "steps");
      return { steps };
    } catch (error) {
      console.error("❌ parse-retroplanning-notes failed:", error);
      return { error: (error as Error).message };
    }
  });
