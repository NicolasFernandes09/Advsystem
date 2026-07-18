import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

// Config separado do vite.config.ts de propósito: o vite.config.ts do
// projeto usa @lovable.dev/vite-tanstack-config (TanStack Start + Cloudflare
// + codegen de rotas), que não é necessário — e adiciona complexidade real —
// para rodar testes unitários de funções puras. Testes de componente que
// precisem de roteador/DOM usam @testing-library/react diretamente.
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "jsdom",
    globals: true,
    css: false,
  },
});
