import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { IaAnalise } from "@/lib/types";
import { analisarCaso, type IaAnaliseEntrada } from "@/services/ia-juridica/rule-based-analyzer";
import { toast } from "sonner";

export function useIaAnalises(casoId: string | null) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ["ia_analises", casoId ?? "none"] as const;

  const query = useQuery({
    queryKey,
    enabled: !!casoId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ia_analises")
        .select("*")
        .eq("caso_id", casoId as string)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as IaAnalise[];
    },
  });

  const analisar = useMutation({
    mutationFn: async (entrada: IaAnaliseEntrada) => {
      if (!casoId) throw new Error("Nenhum caso selecionado");
      const saida = analisarCaso(entrada);
      const { error } = await supabase.from("ia_analises").insert({
        caso_id: casoId,
        entrada: entrada as unknown as Record<string, unknown>,
        resultado: saida.resultado,
        tese_sugerida: saida.teseSugerida,
        risco: saida.risco,
        complementacao_necessaria: saida.complementacaoNecessaria,
        provider: "rule_based",
        user_id: user?.id,
      } as never);
      if (error) throw error;
      return saida;
    },
    onSuccess: () => {
      toast.success("Análise gerada");
      queryClient.invalidateQueries({ queryKey: ["ia_analises", casoId ?? "none"] });
    },
    onError: (err) => {
      toast.error("Erro ao gerar análise");
      console.error(err);
    },
  });

  return {
    analises: query.data ?? [],
    loading: query.isLoading,
    ultima: query.data?.[0] ?? null,
    analisar: analisar.mutate,
    analisando: analisar.isPending,
  };
}
