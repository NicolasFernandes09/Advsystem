import { createStart } from "@tanstack/react-start";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

// Este arquivo não existia — attachSupabaseAuth (gerado automaticamente
// junto com auth-middleware.ts) nunca tinha sido registrado, então nenhuma
// server function do projeto até agora recebia o Bearer token do usuário
// automaticamente (achado da Auditoria Independente). Necessário para as
// server functions em src/lib/admin-users.ts (fora de qualquer diretório
// "server/" ou arquivo ".server.ts" de propósito — ver comentário no topo
// daquele arquivo sobre o import-protection-plugin do TanStack Start).
export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
}));
