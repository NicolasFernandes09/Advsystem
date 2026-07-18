import { QueryClient } from "@tanstack/react-query";

// Singleton compartilhado por toda a árvore de rotas (ver src/routes/__root.tsx).
// staleTime alto porque os dados do escritório mudam por ação humana, não em
// tempo real — evita refetch redundante ao trocar de aba/módulo.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});
