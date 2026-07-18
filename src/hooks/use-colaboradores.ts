import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Colaborador } from "@/lib/types";
import { toast } from "sonner";

export function useColaboradores() {
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchColaboradores = useCallback(async () => {
    const { data, error } = await supabase
      .from("colaboradores")
      .select("*")
      .order("nome", { ascending: true });

    if (error) {
      toast.error("Erro ao carregar colaboradores");
      console.error(error);
    } else {
      setColaboradores((data as unknown as Colaborador[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchColaboradores();
  }, [fetchColaboradores]);

  const create = useCallback(
    async (data: Record<string, unknown>) => {
      const { error } = await supabase.from("colaboradores").insert(data as never);
      if (error) {
        toast.error("Erro ao criar colaborador");
        console.error(error);
      } else {
        toast.success("Colaborador criado");
        fetchColaboradores();
      }
    },
    [fetchColaboradores],
  );

  const update = useCallback(
    async (id: string, data: Partial<Colaborador>) => {
      const { error } = await supabase
        .from("colaboradores")
        .update(data as never)
        .eq("id", id);
      if (error) {
        toast.error("Erro ao atualizar colaborador");
        console.error(error);
      } else {
        toast.success("Colaborador atualizado");
        fetchColaboradores();
      }
    },
    [fetchColaboradores],
  );

  return { colaboradores, loading, create, update, refetch: fetchColaboradores };
}
