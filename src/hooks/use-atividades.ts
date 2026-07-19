import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const LIMIT = 60;

export type AtividadeTipo = "negocio" | "tecnico" | "acesso";

export interface Atividade {
  id: string;
  tipo: AtividadeTipo;
  mensagem: string;
  autor: string;
  created_at: string;
}

const TABLE_LABELS: Record<string, string> = {
  clientes: "Cliente",
  casos_salario_maternidade: "Caso SM",
  faturamentos: "Faturamento",
  documentos: "Documento",
  contratos: "Contrato",
  agenda_eventos: "Evento de agenda",
  followups: "Follow-up",
  tarefas: "Tarefa",
  user_roles: "Papel de usuário",
  profiles: "Perfil de usuário",
};

const ACAO_LABELS: Record<string, string> = {
  INSERT: "criado",
  UPDATE: "atualizado",
  DELETE: "removido",
};

// Une três fontes que já existiam antes desta rodada e nunca tiveram uma
// tela de consolidação: audit_log (técnico, todas as tabelas com trigger),
// historico_operacional (negócio, mudanças de etapa/observações) e
// login_audit (acessos — visível só para admin via RLS, então para
// qualquer outro papel a consulta simplesmente volta vazia).
export function useAtividades() {
  const query = useQuery({
    queryKey: ["atividades-recentes"],
    queryFn: async (): Promise<Atividade[]> => {
      const [profilesRes, auditRes, historicoRes, loginRes] = await Promise.all([
        supabase.from("profiles").select("id, nome, email"),
        supabase
          .from("audit_log")
          .select("id, tabela, acao, user_id, created_at")
          .order("created_at", { ascending: false })
          .limit(LIMIT),
        supabase
          .from("historico_operacional")
          .select("id, descricao, user_id, created_at, cliente:clientes(nome)")
          .order("created_at", { ascending: false })
          .limit(LIMIT),
        supabase
          .from("login_audit")
          .select("id, evento, user_id, created_at")
          .order("created_at", { ascending: false })
          .limit(LIMIT),
      ]);

      if (auditRes.error) throw auditRes.error;
      if (historicoRes.error) throw historicoRes.error;
      // login_audit pode vir vazio por RLS (não-admin) — isso não é erro.

      const nomePorId: Record<string, string> = {};
      for (const p of profilesRes.data ?? []) {
        nomePorId[p.id] = p.nome || p.email || "Usuário";
      }
      const autor = (userId: string | null) => (userId && nomePorId[userId]) || "Sistema";

      const tecnico: Atividade[] = (auditRes.data ?? []).map((r) => ({
        id: `audit-${r.id}`,
        tipo: "tecnico" as const,
        mensagem: `${TABLE_LABELS[r.tabela] ?? r.tabela} ${ACAO_LABELS[r.acao] ?? r.acao.toLowerCase()}`,
        autor: autor(r.user_id),
        created_at: r.created_at,
      }));

      const historicoData = (historicoRes.data ?? []) as unknown as {
        id: string;
        descricao: string;
        user_id: string | null;
        created_at: string;
        cliente: { nome: string } | null;
      }[];
      const negocio: Atividade[] = historicoData.map((r) => ({
        id: `hist-${r.id}`,
        tipo: "negocio" as const,
        mensagem: r.cliente?.nome ? `${r.descricao} — ${r.cliente.nome}` : r.descricao,
        autor: autor(r.user_id),
        created_at: r.created_at,
      }));

      const acesso: Atividade[] = (loginRes.data ?? []).map((r) => ({
        id: `login-${r.id}`,
        tipo: "acesso" as const,
        mensagem: r.evento === "signed_in" ? "Login realizado" : "Logout realizado",
        autor: autor(r.user_id),
        created_at: r.created_at,
      }));

      return [...tecnico, ...negocio, ...acesso].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    },
  });

  return { atividades: query.data ?? [], loading: query.isLoading, refetch: query.refetch };
}
