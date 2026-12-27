import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,         // 5 minutes - évite les refetch inutiles
        gcTime: 10 * 60 * 1000,           // 10 minutes - garde en cache plus longtemps
        refetchOnWindowFocus: false,      // Éviter refetch à chaque focus de fenêtre
        refetchOnReconnect: false,        // Éviter refetch à chaque reconnexion
        retry: 1,                          // Max 1 retry au lieu de 3 par défaut
      },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
