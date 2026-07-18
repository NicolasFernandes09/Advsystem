import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { Faturamento } from "@/lib/types";
import { toast } from "sonner";

export function useFaturamentos() {
  const { user } = useAuth();
  const [faturamentos, setFaturamentos] = useState<Faturamento[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFaturamentos = useCallback(async () => {
    const { data, error } = await supabase
      .from("faturamentos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Erro ao carregar faturamentos");
      console.error(error);
    } else {
      setFaturamentos((data as unknown as Faturamento[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchFaturamentos();
  }, [fetchFaturamentos]);

  const create = useCallback(
    async (data: Record<string, unknown>) => {
      if (!user) return;
      const { error } = await supabase.from("faturamentos").insert({
        ...data,
        user_id: user.id,
      } as never);
      if (error) {
        toast.error("Erro ao criar faturamento");
        console.error(error);
      } else {
        toast.success("Faturamento criado");
        fetchFaturamentos();
      }
    },
    [user, fetchFaturamentos],
  );

  const update = useCallback(
    async (id: string, data: Partial<Faturamento>) => {
      const { error } = await supabase
        .from("faturamentos")
        .update(data as never)
        .eq("id", id);
      if (error) {
        toast.error("Erro ao atualizar faturamento");
        console.error(error);
      } else {
        toast.success("Faturamento atualizado");
        fetchFaturamentos();
      }
    },
    [fetchFaturamentos],
  );

  return { faturamentos, loading, create, update, refetch: fetchFaturamentos };
}
