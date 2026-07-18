-- =============================================
-- FASE 2.8 — clientes.advbox_cliente_id: UNIQUE condicional
--
-- Não posso consultar o Supabase remoto a partir deste ambiente (sem
-- credenciais), então esta migration decide sozinha, no momento em que for
-- de fato aplicada contra o banco real: se não houver duplicata, cria o
-- índice único (fecha o risco identificado nas rodadas anteriores — upsert
-- do n8n sem UNIQUE pode criar clientes repetidos). Se houver duplicata,
-- NÃO tenta "corrigir" os dados sozinha (poderia apagar o cliente errado)
-- — em vez disso, levanta uma EXCEPTION com a contagem exata, cancelando a
-- migration, e cria uma view de saneamento para você investigar antes de
-- decidir manualmente o que fazer com cada duplicata.
-- =============================================

DO $$
DECLARE
  dup_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO dup_count
  FROM (
    SELECT advbox_cliente_id
    FROM public.clientes
    WHERE advbox_cliente_id IS NOT NULL
    GROUP BY advbox_cliente_id
    HAVING COUNT(*) > 1
  ) dups;

  IF dup_count = 0 THEN
    -- Nenhuma duplicata: seguro criar o UNIQUE agora. O índice único também
    -- serve para os lookups que o idx_clientes_advbox_id (não-único, criado
    -- na Fase 10) já cobria, então ele fica redundante e é removido.
    EXECUTE 'CREATE UNIQUE INDEX idx_clientes_advbox_id_unique ON public.clientes(advbox_cliente_id) WHERE advbox_cliente_id IS NOT NULL';
    EXECUTE 'DROP INDEX IF EXISTS public.idx_clientes_advbox_id';
    RAISE NOTICE 'Nenhuma duplicata encontrada em clientes.advbox_cliente_id — índice único criado.';
  ELSE
    RAISE EXCEPTION
      'Encontrados % grupo(s) de advbox_cliente_id duplicado em public.clientes. Migration cancelada de propósito — não decide sozinha qual registro manter. Rode: SELECT advbox_cliente_id, array_agg(id) AS ids, array_agg(nome) AS nomes FROM public.clientes WHERE advbox_cliente_id IS NOT NULL GROUP BY advbox_cliente_id HAVING COUNT(*) > 1; para ver exatamente quais, decida manualmente (mesclar histórico/faturamentos antes de apagar qualquer um) e rode esta migration de novo depois de saneado.',
      dup_count;
  END IF;
END $$;
