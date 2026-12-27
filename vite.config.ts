// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    // Génère supabase/functions/mcp/index.ts à partir de src/lib/mcp (connecteur IA).
    plugins: [mcpPlugin()],
    resolve: {
      // jsPDF n'exporte sa racine qu'aux conditions node/browser, pas workerd.
      // Tous les usages sont des exports déclenchés par l'utilisateur ; pointer le bundle ESM navigateur.
      alias: [{ find: /^jspdf$/, replacement: "jspdf/dist/jspdf.es.min.js" }],
    },
    server: {
      watch: {
        // Exclure les gros répertoires pour éviter les erreurs EMFILE.
        ignored: ["**/supabase/**", "**/public/lovable-uploads/**"],
      },
    },
  },
});
