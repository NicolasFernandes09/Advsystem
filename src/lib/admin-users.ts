// Server functions de gestão de usuários (Fase 2.1). Fica em src/lib/ (não
// src/server/, não sufixo .server.ts) de propósito: o hook cliente
// (src/hooks/use-admin-users.ts) precisa importar as referências de
// createServerFn exportadas aqui para poder chamá-las via useServerFn() —
// isso É o padrão correto (RPC bridge automático do createServerFn). O
// plugin de proteção de import do TanStack Start bloqueia a build se
// qualquer caminho contendo `/server/` ou terminando em `.server.ts` for
// alcançável a partir de código cliente, incondicionalmente — foi assim que
// ele pegou o erro nas duas primeiras tentativas deste arquivo (uma vez por
// estar dentro de src/server/, outra por ainda importar client.server.ts a
// partir de um caminho bloqueado). A garantia de que a service role key
// nunca vaza pro bundle do navegador vem de client.server.ts continuar
// isolado (sufixo .server.ts) e só ser importado por este arquivo, que por
// sua vez só expõe os `.handler()` via RPC — confirmado nesta rodada
// inspecionando o dist/client gerado (ver relatório).
//
// Toda função aqui exige o middleware requireSupabaseAuth (identifica quem
// está chamando via Bearer token) e depois verifica explicitamente que o
// chamador tem o papel 'admin' em user_roles — sem isso, qualquer usuário
// autenticado poderia listar/banir/convidar outros usuários só por saber
// que o endpoint existe. Nunca confie em RLS aqui: supabaseAdmin ignora RLS
// de propósito (é assim que a Admin API funciona), então a checagem de
// autorização precisa ser feita manualmente neste arquivo.
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { SupabaseClient } from "@supabase/supabase-js";

// Convite/redefinição de senha precisam de um redirectTo apontando para
// /reset-password (a mesma tela que já trata a sessão temporária de
// recovery). Sem isto, o Supabase usa o Site URL padrão do projeto
// configurado no painel, que pode não bater com o domínio real do deploy —
// derivar do header da requisição é mais confiável que assumir uma URL fixa.
// O Supabase só aceita o redirect se a URL estiver na allow-list de
// "Redirect URLs" do projeto (Authentication → URL Configuration) — isso é
// configuração de painel, não de código; ver DEPLOY.md.
function getOrigin(): string | undefined {
  const request = getRequest();
  const originHeader = request?.headers.get("origin");
  if (originHeader) return originHeader;
  const host = request?.headers.get("host");
  return host ? `https://${host}` : undefined;
}

async function assertAdmin(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw new Error("Erro ao verificar permissão");
  if (!data) throw new Error("Acesso negado: apenas administradores podem gerenciar usuários");
}

export interface AdminUserRow {
  id: string;
  email: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
  banned: boolean;
}

export const listAuthUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminUserRow[]> => {
    await assertAdmin(context.supabase, context.userId);

    const { data, error } = await supabaseAdmin.auth.admin.listUsers();
    if (error) throw new Error(error.message);

    return data.users.map((u) => {
      const bannedUntil = (u as unknown as { banned_until?: string | null }).banned_until;
      const banned = !!bannedUntil && new Date(bannedUntil).getTime() > Date.now();
      return {
        id: u.id,
        email: u.email ?? null,
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at ?? null,
        email_confirmed_at: u.email_confirmed_at ?? null,
        banned,
      };
    });
  });

export const inviteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { email: string; nome?: string }) => data)
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);

    const origin = getOrigin();
    const { error } = await supabaseAdmin.auth.admin.inviteUserByEmail(data.email, {
      data: { nome: data.nome ?? null },
      redirectTo: origin ? `${origin}/reset-password` : undefined,
    });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });

export const setUserBanned = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { targetUserId: string; banned: boolean }) => data)
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);

    if (data.targetUserId === context.userId) {
      throw new Error("Você não pode bloquear a própria conta");
    }

    // "876000h" ≈ 100 anos — efetivamente permanente até alguém desbloquear.
    // "none" remove o bloqueio. É o mecanismo oficial da Admin API do
    // Supabase; não existe um campo boolean simples "ativo" em auth.users.
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.targetUserId, {
      ban_duration: data.banned ? "876000h" : "none",
    });
    if (error) throw new Error(error.message);

    // Mantém public.profiles.ativo coerente com o estado real de auth.users,
    // já que o resto do app (dropdowns de responsável, etc.) lê profiles,
    // não a Admin API.
    await supabaseAdmin
      .from("profiles")
      .update({ ativo: !data.banned } as never)
      .eq("id", data.targetUserId);

    return { ok: true as const };
  });

export const sendAdminPasswordReset = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { email: string }) => data)
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);

    const origin = getOrigin();
    const { error } = await supabaseAdmin.auth.resetPasswordForEmail(data.email, {
      redirectTo: origin ? `${origin}/reset-password` : undefined,
    });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
