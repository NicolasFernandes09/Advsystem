import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { ContratoTemplate } from "@/lib/types";
import { toast } from "sonner";

const QUERY_KEY = ["contrato_templates"] as const;

export function useContratoTemplates() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contrato_templates")
        .select("*")
        .order("categoria", { ascending: true })
        .order("versao", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ContratoTemplate[];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: QUERY_KEY });

  // Versionamento por append: desativa a versão ativa atual da categoria
  // (se existir) e insere a nova como ativa, com versao = max + 1. Duas
  // chamadas separadas (não é uma transação real — o Supabase client não
  // expõe transações multi-statement sem uma função RPC dedicada), então
  // em tese uma falha entre os dois passos pode deixar a categoria sem
  // nenhuma versão ativa temporariamente; um novo salvamento resolve.
  const criarVersao = useMutation({
    mutationFn: async (payload: { categoria: string; nome: string; corpo_clausulas: string }) => {
      const { data: existentes, error: fetchErr } = await supabase
        .from("contrato_templates")
        .select("id, versao")
        .eq("categoria", payload.categoria)
        .order("versao", { ascending: false })
        .limit(1);
      if (fetchErr) throw fetchErr;

      const versaoAnterior = existentes?.[0];
      if (versaoAnterior) {
        const { error: deactivateErr } = await supabase
          .from("contrato_templates")
          .update({ ativo: false } as never)
          .eq("categoria", payload.categoria)
          .eq("ativo", true);
        if (deactivateErr) throw deactivateErr;
      }

      const { error: insertErr } = await supabase.from("contrato_templates").insert({
        categoria: payload.categoria,
        nome: payload.nome,
        corpo_clausulas: payload.corpo_clausulas,
        versao: (versaoAnterior?.versao ?? 0) + 1,
        ativo: true,
        user_id: user?.id,
      } as never);
      if (insertErr) throw insertErr;
    },
    onSuccess: () => {
      toast.success("Modelo salvo como nova versão");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao salvar modelo");
      console.error(err);
    },
  });

  const templates = query.data ?? [];
  const ativos = templates.filter((t) => t.ativo);
  const porCategoria = (categoria: string) => ativos.find((t) => t.categoria === categoria) ?? null;

  return {
    templates,
    ativos,
    porCategoria,
    loading: query.isLoading,
    criarVersao: criarVersao.mutate,
    salvando: criarVersao.isPending,
    refetch: query.refetch,
  };
}
