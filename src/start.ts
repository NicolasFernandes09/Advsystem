import { createStart } from "@tanstack/react-start";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

// Este arquivo não existia — attachSupabaseAuth (gerado automaticamente
// junto com auth-middleware.ts) nunca tinha sido registrado, então nenhuma
// server function do projeto até agora recebia o Bearer token do usuário
// automaticamente (achado da Auditoria Independente). Necessário para as
// novas server functions em src/server/admin-users.server.ts.
export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
}));
