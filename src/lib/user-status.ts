// Extraído de config-usuarios.tsx (Fase 6) para poder ser testado sem
// precisar renderizar o componente — a ordem de precedência aqui é a regra
// de negócio real que decide o que um admin vê e pode fazer com cada conta:
// bloqueado > inativo > convite pendente > ativo.
export type UserStatus = "bloqueado" | "inativo" | "convite_pendente" | "ativo";

export interface UserStatusProfile {
  ativo: boolean;
}

export interface UserStatusAuthInfo {
  banned: boolean;
  email_confirmed_at: string | null;
}

export function deriveUserStatus(
  profile: UserStatusProfile,
  authInfo: UserStatusAuthInfo | null | undefined,
): UserStatus {
  if (authInfo?.banned) return "bloqueado";
  if (!profile.ativo) return "inativo";
  if (authInfo && !authInfo.email_confirmed_at) return "convite_pendente";
  return "ativo";
}
