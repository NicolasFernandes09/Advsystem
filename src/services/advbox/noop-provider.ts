import type {
  AdvboxClienteRef,
  AdvboxHistoricoItem,
  AdvboxService,
  AdvboxTarefaRef,
} from "./types";

/**
 * Implementação Fase 10: NÃO chama a API do Advbox. A sincronização real de
 * Clientes/Casos continua sendo feita inteiramente pelo n8n (fora deste
 * repositório) — este provider existe só para o restante do app já poder
 * programar contra a interface `AdvboxService` sem esperar a integração
 * direta ser construída, e sem duplicar o que o n8n já faz.
 */
export const noopProvider: AdvboxService = {
  nome: "noop",
  async buscarCliente(): Promise<AdvboxClienteRef | null> {
    throw new Error(
      "Integração direta com Advbox ainda não implementada — a sincronização de clientes é feita pelo n8n.",
    );
  },
  async listarTarefas(): Promise<AdvboxTarefaRef[]> {
    throw new Error("Integração direta com Advbox ainda não implementada.");
  },
  async listarHistorico(): Promise<AdvboxHistoricoItem[]> {
    throw new Error("Integração direta com Advbox ainda não implementada.");
  },
};
