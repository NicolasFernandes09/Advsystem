import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SM_ALL_STAGES } from "@/lib/sm-types";

const STAGE_LABELS: Record<string, string> = Object.fromEntries(
  SM_ALL_STAGES.map((s) => [s.id, s.label]),
);

export interface EtapaTempoMedio {
  etapa: string;
  mediaDias: number;
  amostras: number;
}

export interface ProdutividadeColaborador {
  nome: string;
  concluidas: number;
}

// Teto de segurança para não puxar o histórico inteiro — mesma lógica de
// SAFETY_LIMIT em use-clientes.ts/use-casos-sm.ts, aqui limitado também por
// janela de tempo (6 meses) já que o volume de eventos cresce mais rápido
// que o de casos.
const HISTORICO_SAFETY_LIMIT = 3000;

// Tempo médio por etapa: cada linha de historico_operacional com
// tipo="mudanca_etapa" marca o instante em que um caso ENTROU na etapa
// citada na descrição ("Caso SM movido para X"). O tempo que o caso passou
// na etapa anterior é a diferença entre duas movimentações consecutivas do
// mesmo caso_sm_id.
export function useTemposPorEtapa() {
  const query = useQuery({
    queryKey: ["dashboard-tempos-etapa"],
    queryFn: async (): Promise<EtapaTempoMedio[]> => {
      const seisMesesAtras = new Date();
      seisMesesAtras.setMonth(seisMesesAtras.getMonth() - 6);

      const { data, error } = await supabase
        .from("historico_operacional")
        .select("caso_sm_id, descricao, created_at")
        .eq("tipo", "mudanca_etapa")
        .not("caso_sm_id", "is", null)
        .gte("created_at", seisMesesAtras.toISOString())
        .order("caso_sm_id", { ascending: true })
        .order("created_at", { ascending: true })
        .limit(HISTORICO_SAFETY_LIMIT);
      if (error) throw error;

      const somaPorEtapa: Record<string, { somaDias: number; amostras: number }> = {};
      let casoAtual: string | null = null;
      let etapaAnterior: string | null = null;
      let dataAnterior: Date | null = null;

      for (const row of data ?? []) {
        const etapa = /movido para (\w+)/.exec(row.descricao ?? "")?.[1] ?? null;
        const criado = new Date(row.created_at);

        if (row.caso_sm_id !== casoAtual) {
          casoAtual = row.caso_sm_id;
          etapaAnterior = etapa;
          dataAnterior = criado;
          continue;
        }

        if (etapaAnterior && dataAnterior) {
          const dias = (criado.getTime() - dataAnterior.getTime()) / 86400000;
          if (dias >= 0) {
            const bucket = (somaPorEtapa[etapaAnterior] ??= { somaDias: 0, amostras: 0 });
            bucket.somaDias += dias;
            bucket.amostras += 1;
          }
        }
        etapaAnterior = etapa;
        dataAnterior = criado;
      }

      return Object.entries(somaPorEtapa)
        .map(([etapa, { somaDias, amostras }]) => ({
          etapa: STAGE_LABELS[etapa] ?? etapa,
          mediaDias: Math.round((somaDias / amostras) * 10) / 10,
          amostras,
        }))
        .sort((a, b) => b.mediaDias - a.mediaDias)
        .slice(0, 10);
    },
  });

  return { temposPorEtapa: query.data ?? [], loading: query.isLoading };
}

// Produtividade real da equipe: tarefas concluídas nos últimos 30 dias,
// agrupadas por responsável — usa o módulo Tarefas (dado real, não estimado).
export function useProdutividadeEquipe() {
  const query = useQuery({
    queryKey: ["dashboard-produtividade"],
    queryFn: async (): Promise<ProdutividadeColaborador[]> => {
      const trintaDiasAtras = new Date();
      trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);

      const { data, error } = await supabase
        .from("tarefas")
        .select("responsavel:colaboradores(nome)")
        .eq("status", "concluida")
        .gte("concluida_em", trintaDiasAtras.toISOString())
        .limit(2000);
      if (error) throw error;

      const counts: Record<string, number> = {};
      for (const row of (data ?? []) as unknown as { responsavel: { nome: string } | null }[]) {
        const nome = row.responsavel?.nome ?? "Sem responsável";
        counts[nome] = (counts[nome] ?? 0) + 1;
      }

      return Object.entries(counts)
        .map(([nome, concluidas]) => ({ nome, concluidas }))
        .sort((a, b) => b.concluidas - a.concluidas)
        .slice(0, 8);
    },
  });

  return { produtividade: query.data ?? [], loading: query.isLoading };
}
