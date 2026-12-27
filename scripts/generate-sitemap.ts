/**
 * Génère public/sitemap.xml à partir des pages statiques + des contenus
 * dynamiques Supabase (prestataires visibles + articles de blog publiés).
 *
 * Exécuté automatiquement avant `vite dev` et `vite build` via les scripts
 * `predev` / `prebuild` de package.json.
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { staticPages } from "../src/data/sitemapStaticPages";

const BASE_URL = "https://mariable.fr";
const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL ?? "https://bgidfcqktsttzlwlumtz.supabase.co";
const SUPABASE_ANON_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJnaWRmY3FrdHN0dHpsd2x1bXR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDM0MjM1MTYsImV4cCI6MjA1ODk5OTUxNn0.ij6dWi7LiWNk9mh3SknY1N8-upp9l20R7CZZDeAMEys";





interface Row {
  slug: string | null;
  updated_at: string | null;
  audience?: string | null;
  translation_of?: string | null;
}

async function fetchAll(table: string, query: string): Promise<Row[]> {
  const url = `${SUPABASE_URL}/rest/v1/${table}?${query}`;
  const res = await fetch(url, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
  });
  if (!res.ok) {
    console.warn(`⚠️  Sitemap: ${table} fetch failed (${res.status})`);
    return [];
  }
  return (await res.json()) as Row[];
}

function formatDate(d: string | null): string | null {
  if (!d) return null;
  try {
    return new Date(d).toISOString().split("T")[0];
  } catch {
    return null;
  }
}

function lastmodTag(d: string | null): string {
  // <lastmod> uniquement quand une date de modification réelle existe.
  // Pas de repli sur la date de build : une date fabriquée n'est pas fiable.
  return d ? `\n    <lastmod>${d}</lastmod>` : "";
}

function buildXml(prestataires: Row[], blogPosts: Row[]): string {
  const urls = [
    ...staticPages.map(
      (p) =>
        `  <url>\n    <loc>${BASE_URL}${p.url}</loc>${lastmodTag(p.lastmod ?? null)}\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`,
    ),
    ...prestataires.map(
      (p) =>
        `  <url>\n    <loc>${BASE_URL}/prestataire/${p.slug}</loc>${lastmodTag(formatDate(p.updated_at))}\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>`,
    ),
    ...blogPosts.map(
      (p) =>
        `  <url>\n    <loc>${BASE_URL}${(p.audience === 'pro' && p.translation_of) || ['wedding-photographer-videographer-duo', 'wedding-entertainment-ideas-2027', 'should-you-go-to-a-wedding-fair', 'wedding-fairs-france-2027', 'christmas-gifts-for-engaged-couples', 'christmas-gifts-for-the-bride-to-be', 'christmas-gifts-for-the-groom-to-be'].includes(p.slug ?? '') && p.translation_of ? '/en' : ''}${p.audience === "pro" ? "/conseils-professionnels" : "/conseilsmariage"}/${p.slug}</loc>${lastmodTag(formatDate(p.updated_at))}\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`,
    ),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

async function main() {
  const [prestRaw, blogRaw] = await Promise.all([
    fetchAll(
      "prestataires_rows",
      "select=slug,updated_at&visible=eq.true&limit=10000",
    ),
    fetchAll(
      "blog_posts",
      "select=slug,updated_at,audience,translation_of&status=eq.published&limit=10000",
    ),
  ]);

  const prestataires = prestRaw.filter((p) => p.slug);
  const blogPosts = blogRaw.filter((p) => p.slug);

  const xml = buildXml(prestataires, blogPosts);
  const outPath = resolve("public/sitemap.xml");
  writeFileSync(outPath, xml);
  console.log(
    `✅ sitemap.xml written: ${staticPages.length} static + ${prestataires.length} prestataires + ${blogPosts.length} blog posts`,
  );
}

main().catch((err) => {
  console.error("❌ Sitemap generation failed:", err);
  process.exit(0); // ne bloque pas le build
});
