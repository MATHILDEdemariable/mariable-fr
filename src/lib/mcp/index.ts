import { auth, defineMcp, type McpDefinitionInput } from "@lovable.dev/mcp-js";
import searchPrestataires from "./tools/search-prestataires";
import listBlogPosts from "./tools/list-blog-posts";
import getMyProfile from "./tools/get-my-profile";
import listMyWeddingProjects from "./tools/list-my-wedding-projects";
import weddingTools from "./tools/weddings";
import addressBookTools from "./tools/address-book";
import guestTools from "./tools/guests";
import seatingTools from "./tools/seating";
import budgetTools from "./tools/budget";
import vendorTools from "./tools/vendors";
import taskTools from "./tools/tasks";
import jourJTools from "./tools/jour-j";
import deleteItem from "./tools/delete-item";

// The OAuth issuer MUST be the direct Supabase host (not a proxy). Built from
// the project ref which Vite inlines at build time — keeps this file import-safe.
const projectRef =
  import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

// The library's type-erased tool shape rejects explicit `undefined` on optional
// keys under exactOptionalPropertyTypes; copy each tool leaving unset keys out.
type AnyTool = McpDefinitionInput["tools"][number];
type LooseTool = Pick<AnyTool, "name" | "title" | "description" | "handler"> & {
  readonly inputSchema?: AnyTool["inputSchema"] | undefined;
  readonly outputSchema?: AnyTool["outputSchema"] | undefined;
  readonly annotations?: AnyTool["annotations"] | undefined;
};
const eraseTool = (tool: LooseTool): AnyTool => ({
  name: tool.name,
  title: tool.title,
  description: tool.description,
  ...(tool.inputSchema !== undefined ? { inputSchema: tool.inputSchema } : {}),
  ...(tool.outputSchema !== undefined ? { outputSchema: tool.outputSchema } : {}),
  ...(tool.annotations !== undefined ? { annotations: tool.annotations } : {}),
  handler: tool.handler,
});

export default defineMcp({
  name: "mariable-mcp",
  title: "Mariable",
  version: "0.2.0",
  instructions:
    "Mariable est la plateforme d'organisation de mariage pour les couples et les wedding planners. Recherche publique : annuaire de prestataires et articles de conseils. Avec le compte connecté : mariages, invités, plan de table, budget, suivi des prestataires, checklist, déroulé et équipe du jour J, carnet d'adresses professionnel. Commencez par lister les mariages pour obtenir un wedding_id, lisez avant de modifier, et ne supprimez qu'à la demande explicite de l'utilisateur. Les droits sont ceux du compte : un élément refusé n'est pas modifiable par cet utilisateur.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [
    searchPrestataires,
    listBlogPosts,
    getMyProfile,
    listMyWeddingProjects,
    ...weddingTools,
    ...addressBookTools,
    ...guestTools,
    ...seatingTools,
    ...budgetTools,
    ...vendorTools,
    ...taskTools,
    ...jourJTools,
    deleteItem,
  ].map(eraseTool),
});
