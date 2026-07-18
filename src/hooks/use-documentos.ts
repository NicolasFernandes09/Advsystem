import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { Documento, DocumentoStatus } from "@/lib/types";
import { whatsappProvider } from "@/services/whatsapp";
import { toast } from "sonner";

const PAGE_SIZE = 20;

interface DocumentosFilter {
  clienteId?: string;
  casoId?: string;
  status?: DocumentoStatus;
}

export function useDocumentos(filter: DocumentosFilter = {}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);

  const queryKey = [
    "documentos",
    filter.clienteId ?? null,
    filter.casoId ?? null,
    filter.status ?? null,
    page,
  ] as const;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      // Sempre traz o nome do cliente junto — string de select fixa (não
      // dinâmica) porque o gerador de tipos do Supabase só infere o shape
      // corretamente quando o literal é estático.
      let q = supabase
        .from("documentos")
        .select("*, cliente:clientes(nome)", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

      if (filter.clienteId) q = q.eq("cliente_id", filter.clienteId);
      if (filter.casoId) q = q.eq("caso_id", filter.casoId);
      if (filter.status) q = q.eq("status", filter.status);

      const { data, error, count } = await q;
      if (error) throw error;
      return {
        rows: (data ?? []) as (Documento & { cliente?: { nome: string } | null })[],
        count: count ?? 0,
      };
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["documentos"] });

  const create = useMutation({
    mutationFn: async (payload: {
      cliente_id: string;
      caso_id?: string | null;
      nome: string;
      tipo_documento?: string | null;
      arquivo_url?: string | null;
      observacao?: string | null;
    }) => {
      const { error } = await supabase
        .from("documentos")
        .insert({ ...payload, user_id: user?.id } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Documento adicionado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao adicionar documento");
      console.error(err);
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({
      id,
      status,
      observacao,
      clienteId,
      nomeDocumento,
    }: {
      id: string;
      status: DocumentoStatus;
      observacao?: string;
      /** Se informado (junto de nomeDocumento), enfileira um aviso ao cliente quando o documento é rejeitado. */
      clienteId?: string;
      nomeDocumento?: string;
    }) => {
      const { error } = await supabase
        .from("documentos")
        .update({ status, observacao } as never)
        .eq("id", id);
      if (error) throw error;

      if (status === "rejeitado" && clienteId) {
        // Integração Etapa 7: só enfileira (ver src/services/whatsapp) —
        // nenhum envio real acontece. Falha ao enfileirar não deve
        // reverter a mudança de status do documento, por isso não relança.
        try {
          await whatsappProvider.enviar({
            clienteId,
            mensagem: `Olá! O documento "${nomeDocumento ?? "enviado"}" precisa ser reenviado. Por favor, entre em contato para mais detalhes.`,
          });
        } catch (err) {
          console.error("Falha ao enfileirar aviso de documento rejeitado", err);
        }
      }
    },
    onSuccess: () => {
      toast.success("Status atualizado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao atualizar status");
      console.error(err);
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("documentos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Documento removido");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao remover (é preciso ser administrador)");
      console.error(err);
    },
  });

  return {
    documentos: query.data?.rows ?? [],
    count: query.data?.count ?? 0,
    loading: query.isLoading,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    create: create.mutate,
    updateStatus: updateStatus.mutate,
    remove: remove.mutate,
    refetch: query.refetch,
  };
}

const BUCKET = "documentos";

export async function uploadDocumentoFile(clienteId: string, file: File) {
  const path = `${clienteId}/${Date.now()}-${file.name}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file);
  if (error) throw error;
  return path;
}

export async function getDocumentoSignedUrl(path: string) {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 10);
  if (error) throw error;
  return data.signedUrl;
}
