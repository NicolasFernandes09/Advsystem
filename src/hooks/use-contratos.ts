import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { Contrato, ContratoStatus } from "@/lib/types";
import { whatsappProvider } from "@/services/whatsapp";
import { toast } from "sonner";

const PAGE_SIZE = 20;
const BUCKET = "contratos";

export function useContratos() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);

  const queryKey = ["contratos", page] as const;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error, count } = await supabase
        .from("contratos")
        .select("*, cliente:clientes(nome, cpf, email)", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
      if (error) throw error;
      return {
        rows: (data ?? []) as (Contrato & {
          cliente: { nome: string; cpf: string | null; email: string | null } | null;
        })[],
        count: count ?? 0,
      };
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["contratos"] });

  const create = useMutation({
    mutationFn: async (payload: {
      cliente_id: string;
      caso_id?: string | null;
      tipo_contrato: string;
    }) => {
      const { error } = await supabase
        .from("contratos")
        .insert({ ...payload, user_id: user?.id } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Contrato criado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao criar contrato");
      console.error(err);
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({
      id,
      status,
      clienteId,
    }: {
      id: string;
      status: ContratoStatus;
      clienteId?: string;
    }) => {
      const patch: Record<string, unknown> = { status };
      if (status === "enviado") patch.data_envio = new Date().toISOString();
      if (status === "assinado") patch.data_assinatura = new Date().toISOString();
      const { error } = await supabase
        .from("contratos")
        .update(patch as never)
        .eq("id", id);
      if (error) throw error;

      if (status === "enviado" && clienteId) {
        // Integração Etapa 7: só enfileira, não envia de verdade. Falha aqui
        // não deve reverter a mudança de status do contrato.
        try {
          await whatsappProvider.enviar({
            clienteId,
            mensagem:
              "Olá! Seu contrato foi enviado. Por favor, confira e assine assim que possível.",
          });
        } catch (err) {
          console.error("Falha ao enfileirar aviso de contrato enviado", err);
        }
      }
    },
    onSuccess: () => {
      toast.success("Status do contrato atualizado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao atualizar contrato");
      console.error(err);
    },
  });

  const attachFile = useMutation({
    mutationFn: async ({
      id,
      file,
      filename,
    }: {
      id: string;
      file: File | Blob;
      filename?: string;
    }) => {
      const name = filename ?? (file instanceof File ? file.name : `documento-${Date.now()}.pdf`);
      const path = `${id}/${Date.now()}-${name}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file);
      if (upErr) throw upErr;
      const { error } = await supabase
        .from("contratos")
        .update({ arquivo_pdf: path } as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Arquivo anexado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao anexar arquivo");
      console.error(err);
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contratos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Contrato removido");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao remover (é preciso ser administrador)");
      console.error(err);
    },
  });

  return {
    contratos: query.data?.rows ?? [],
    count: query.data?.count ?? 0,
    loading: query.isLoading,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    create: create.mutate,
    updateStatus: updateStatus.mutate,
    attachFile: attachFile.mutate,
    remove: remove.mutate,
    refetch: query.refetch,
  };
}

export async function getContratoSignedUrl(path: string) {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 10);
  if (error) throw error;
  return data.signedUrl;
}
