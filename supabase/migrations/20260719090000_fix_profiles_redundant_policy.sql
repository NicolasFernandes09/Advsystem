-- =============================================
-- BUG-002 (Auditoria Independente): remove policy redundante em profiles.
--
-- "Admins can update any profile ativo flag" era um subconjunto lógico de
-- "Users can update own profile" (USING (id = auth.uid() OR is_admin(...)))
-- — políticas do mesmo comando são combinadas com OR, então a segunda nunca
-- liberava nada que a primeira já não liberasse. O nome também induzia ao
-- erro: RLS não restringe por coluna, então a policy nunca esteve limitada
-- ao campo `ativo` como o nome sugeria — um admin sempre pôde atualizar
-- qualquer campo de qualquer perfil via a primeira policy.
-- =============================================

DROP POLICY IF EXISTS "Admins can update any profile ativo flag" ON public.profiles;

-- Não é necessário recriar nada: "Users can update own profile" já cobre
-- "id = auth.uid() OR is_admin(auth.uid())", que é exatamente o
-- comportamento pretendido (dono do perfil ou admin podem editar).
