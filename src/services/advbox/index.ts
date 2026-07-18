export type {
  AdvboxClienteRef,
  AdvboxTarefaRef,
  AdvboxHistoricoItem,
  AdvboxService,
} from "./types";
export { noopProvider } from "./noop-provider";
export { mapAdvboxStageToPipelineStage, inferirTipoAgendaFromTarefa } from "./mapping";

import { noopProvider } from "./noop-provider";
import type { AdvboxService } from "./types";

// Provider ativo hoje. A sincronização real de dados continua sendo feita
// pelo n8n; trocar este provider é o único passo necessário quando/se uma
// integração direta com a API do Advbox for implementada.
export const advboxService: AdvboxService = noopProvider;
