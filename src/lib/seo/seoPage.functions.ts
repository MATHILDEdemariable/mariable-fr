import { createServerFn } from "@tanstack/react-start";
import type { SeoPage } from "./pageHeads";

// Balises et contenu de repli d'une adresse publique, calculés côté serveur uniquement.
export const fetchSeoPage = createServerFn({ method: "GET" })
  .inputValidator((input: { path: string }) => ({ path: String(input?.path ?? "/").slice(0, 300) }))
  .handler(async ({ data }): Promise<SeoPage | null> => {
    const { getSeoPage } = await import("./pageHeads");
    return getSeoPage(data.path);
  });
