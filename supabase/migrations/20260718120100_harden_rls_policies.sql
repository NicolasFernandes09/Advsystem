-- =============================================
-- RLS HARDENING
-- As políticas originais liberavam SELECT/INSERT/UPDATE/DELETE para
-- QUALQUER usuário autenticado (USING (true) / WITH CHECK (true)).
-- Isso significa que qualquer conta logada podia apagar toda a base de
-- clientes, casos e faturamentos. Este arquivo substitui essas políticas
-- por regras baseadas em papel (public.has_role / public.is_admin),
-- mantendo a colaboração ampla que o escritório precisa (todo mundo vê o
-- pipeline) mas restringindo as operações destrutivas e os dados
-- financeiros/sensíveis.
--
-- Requer: 20260718120000_rbac_foundation.sql (has_role, is_admin, user_roles)
-- =============================================

-- ---------------------------------------------
-- clientes
-- ---------------------------------------------
DROP POLICY IF EXISTS "Auth users can view clientes" ON public.clientes;
DROP POLICY IF EXISTS "Auth users can create clientes" ON public.clientes;
DROP POLICY IF EXISTS "Auth users can update clientes" ON public.clientes;
DROP POLICY IF EXISTS "Auth users can delete clientes" ON public.clientes;

CREATE POLICY "Staff can view clientes"
  ON public.clientes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can create clientes"
  ON public.clientes FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Staff can update clientes"
  ON public.clientes FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Only admins can delete clientes"
  ON public.clientes FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

-- ---------------------------------------------
-- casos_salario_maternidade
-- ---------------------------------------------
DROP POLICY IF EXISTS "Auth users can view casos_sm" ON public.casos_salario_maternidade;
DROP POLICY IF EXISTS "Auth users can create casos_sm" ON public.casos_salario_maternidade;
DROP POLICY IF EXISTS "Auth users can update casos_sm" ON public.casos_salario_maternidade;
DROP POLICY IF EXISTS "Auth users can delete casos_sm" ON public.casos_salario_maternidade;

CREATE POLICY "Staff can view casos_sm"
  ON public.casos_salario_maternidade FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can create casos_sm"
  ON public.casos_salario_maternidade FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Staff can update casos_sm"
  ON public.casos_salario_maternidade FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Only admins can delete casos_sm"
  ON public.casos_salario_maternidade FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

-- ---------------------------------------------
-- faturamentos (dado financeiro — visibilidade restrita por papel)
-- ---------------------------------------------
DROP POLICY IF EXISTS "Auth users can view faturamentos" ON public.faturamentos;
DROP POLICY IF EXISTS "Auth users can create faturamentos" ON public.faturamentos;
DROP POLICY IF EXISTS "Auth users can update faturamentos" ON public.faturamentos;
DROP POLICY IF EXISTS "Auth users can delete faturamentos" ON public.faturamentos;

CREATE POLICY "Financial roles can view faturamentos"
  ON public.faturamentos FOR SELECT TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR public.has_role(auth.uid(), 'comercial')
    OR public.has_role(auth.uid(), 'juridico')
  );

CREATE POLICY "Financial roles can create faturamentos"
  ON public.faturamentos FOR INSERT TO authenticated
  WITH CHECK (
    public.is_admin(auth.uid())
    OR public.has_role(auth.uid(), 'comercial')
  );

CREATE POLICY "Financial roles can update faturamentos"
  ON public.faturamentos FOR UPDATE TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR public.has_role(auth.uid(), 'comercial')
  );

CREATE POLICY "Only admins can delete faturamentos"
  ON public.faturamentos FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

-- ---------------------------------------------
-- colaboradores (dados de equipe/RH, inclui % de comissão)
-- Diretório continua visível a todo mundo (necessário para atribuir
-- responsáveis), mas só admin gerencia o cadastro.
-- ---------------------------------------------
DROP POLICY IF EXISTS "Auth users can view colaboradores" ON public.colaboradores;
DROP POLICY IF EXISTS "Auth users can create colaboradores" ON public.colaboradores;
DROP POLICY IF EXISTS "Auth users can update colaboradores" ON public.colaboradores;
DROP POLICY IF EXISTS "Auth users can delete colaboradores" ON public.colaboradores;

CREATE POLICY "Staff can view colaboradores"
  ON public.colaboradores FOR SELECT TO authenticated USING (true);

CREATE POLICY "Only admins can create colaboradores"
  ON public.colaboradores FOR INSERT TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Only admins can update colaboradores"
  ON public.colaboradores FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Only admins can delete colaboradores"
  ON public.colaboradores FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

-- ---------------------------------------------
-- historico_operacional (trilha de auditoria — deve ser append-only)
-- A política antiga era "FOR ALL" (permitia inclusive UPDATE/DELETE por
-- qualquer autenticado), o que deixa o histórico do caso alterável/apagável
-- por qualquer usuário. Timeline jurídica precisa ser imutável.
-- ---------------------------------------------
DROP POLICY IF EXISTS "Auth users manage historico" ON public.historico_operacional;

CREATE POLICY "Staff can view historico"
  ON public.historico_operacional FOR SELECT TO authenticated USING (true);

CREATE POLICY "Staff can insert historico"
  ON public.historico_operacional FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Only admins can delete historico"
  ON public.historico_operacional FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

-- Nenhuma política de UPDATE é criada de propósito: histórico é imutável.
