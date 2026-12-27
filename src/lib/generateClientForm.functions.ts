import { createServerFn } from "@tanstack/react-start";

const QUESTION_TYPES = ["short", "long", "date", "time", "number", "choice", "multi"];

export type GeneratedClientFormQuestion = { section: string; label: string; type: string; options?: string[]; required: boolean };

// Transforme un texte libre (notes, liste de questions) en formulaire client structuré — comptes Pro uniquement
export const generateClientForm = createServerFn({ method: "POST" })
  .inputValidator((input: { sourceText: string; language?: string | undefined }) => ({ sourceText: input?.sourceText, language: input?.language ?? "fr" }))
  .handler(async ({ data }): Promise<{ title?: string; intro?: string; questions?: GeneratedClientFormQuestion[]; error?: string }> => {
    try {
      const { requireSupabaseUser, readGatewayOutputText } = await import("./requireSupabaseUser.server");
      const auth = await requireSupabaseUser();
      if (!auth) return { error: "Unauthorized" };
      const { data: callerProfile } = await auth.supabase.from("profiles").select("account_type").eq("id", auth.user.id).maybeSingle();
      if ((callerProfile as { account_type?: string } | null)?.account_type !== "b2b") return { error: "Forbidden" };

      const { sourceText, language } = data;
      const isEnglish = language === "en";
      if (!sourceText || typeof sourceText !== "string" || sourceText.trim().length < 3 || sourceText.length > 8000) {
        return { error: isEnglish ? "Text is empty or too long" : "Texte vide ou trop long" };
      }
      const apiKey = process.env["LOVABLE_API_KEY"];
      if (!apiKey) return { error: "LOVABLE_API_KEY not configured" };

      const instructions = `Tu es wedding planner. À partir du texte, crée un formulaire à envoyer à un couple pour cadrer son mariage.
Retourne : title (court), intro (1-2 phrases chaleureuses), questions (40 max). Chaque question : section (rubrique courte, ex. "Le mariage", "Budget", "Style"), label (question claire), type parmi ${QUESTION_TYPES.join(", ")} (short=réponse courte, long=paragraphe, choice=choix unique, multi=choix multiples), options (tableau de choix si choice/multi, sinon []), required (booléen).
Si le texte est vague, propose des questions pertinentes. Langue de sortie : ${isEnglish ? "anglais" : "français"}.
Réponds UNIQUEMENT avec un JSON : {"title":"","intro":"","questions":[{"section":"","label":"","type":"short","options":[],"required":false}]}`;

      const upstream = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "fetch" },
        body: JSON.stringify({
          model: "openai/gpt-6-astra",
          instructions,
          input: sourceText,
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
        return { error: isEnglish ? "AI returned no form." : "L'IA n'a renvoyé aucun formulaire." };
      }
      const parsed = JSON.parse(jsonMatch[0]) as { title?: unknown; intro?: unknown; questions?: unknown };
      const questions = (Array.isArray(parsed.questions) ? (parsed.questions as Record<string, unknown>[]) : [])
        .slice(0, 40)
        .map((question): GeneratedClientFormQuestion => {
          const type = QUESTION_TYPES.includes(String(question["type"])) ? String(question["type"]) : "short";
          const rawOptions = question["options"];
          const options = (Array.isArray(rawOptions) ? rawOptions : []).map((option: unknown) => String(option).slice(0, 120)).filter(Boolean).slice(0, 20);
          return {
            section: String(question["section"] ?? "").slice(0, 80),
            label: String(question["label"] ?? "").slice(0, 300),
            type: (type === "choice" || type === "multi") && options.length === 0 ? "short" : type,
            ...(type === "choice" || type === "multi" ? { options } : {}),
            required: question["required"] === true,
          };
        })
        .filter((question) => question.label);

      console.log("✅ generate-client-form:", questions.length, "questions");
      return { title: String(parsed.title ?? "").slice(0, 200), intro: String(parsed.intro ?? "").slice(0, 1000), questions };
    } catch (error) {
      console.error("❌ generate-client-form failed:", error);
      return { error: (error as Error).message };
    }
  });
