import { defineTool } from "@lovable.dev/mcp-js";
import { supabaseAnon } from "../supabase";
import { z } from "zod";

export default defineTool({
  name: "list_blog_posts",
  title: "Lister les articles de blog",
  description:
    "Lister les articles de conseils mariage publiés sur Mariable. Retourne titre, slug, catégorie, extrait.",
  inputSchema: {
    category: z.string().optional().describe("Filtrer par catégorie"),
    limit: z.number().int().min(1).max(50).default(20),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ category, limit }) => {
    const supabase = supabaseAnon();
    let q = supabase
      .from("blog_posts")
      .select("id,slug,title,subtitle,category,meta_description,published_at")
      .eq("status", "published" as never)
      .eq("audience", "couple" as never)
      .order("published_at", { ascending: false })
      .limit(limit);
    if (category) q = q.eq("category", category);

    const { data, error } = await q;
    if (error) {
      return { content: [{ type: "text", text: error.message }], isError: true };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? []) }],
      structuredContent: { posts: data ?? [] },
    };
  },
});
