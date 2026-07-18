import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  listAuthUsers,
  inviteUser,
  setUserBanned,
  sendAdminPasswordReset,
  type AdminUserRow,
} from "@/lib/admin-users";
import { toast } from "sonner";

const ADMIN_USERS_QUERY_KEY = ["admin-users"] as const;

// Wrapper React Query em torno das server functions de src/server/admin-users.server.ts.
// Só funciona para quem tem o papel 'admin' — a checagem de verdade acontece
// no servidor (ver assertAdmin lá); aqui só tratamos o erro que volta.
export function useAdminUsers(enabled = true) {
  const queryClient = useQueryClient();
  const listAuthUsersFn = useServerFn(listAuthUsers);
  const inviteUserFn = useServerFn(inviteUser);
  const setUserBannedFn = useServerFn(setUserBanned);
  const sendAdminPasswordResetFn = useServerFn(sendAdminPasswordReset);

  const query = useQuery({
    queryKey: ADMIN_USERS_QUERY_KEY,
    queryFn: async (): Promise<AdminUserRow[]> => listAuthUsersFn(),
    enabled,
    retry: false,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });

  const invite = useMutation({
    mutationFn: async (payload: { email: string; nome?: string }) =>
      inviteUserFn({ data: payload }),
    onSuccess: () => {
      toast.success("Convite enviado");
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message || "Erro ao convidar usuário"),
  });

  const toggleBanned = useMutation({
    mutationFn: async (payload: { targetUserId: string; banned: boolean }) =>
      setUserBannedFn({ data: payload }),
    onSuccess: (_, variables) => {
      toast.success(variables.banned ? "Usuário bloqueado" : "Usuário reativado");
      invalidate();
    },
    onError: (err: Error) => toast.error(err.message || "Erro ao atualizar usuário"),
  });

  const resetPassword = useMutation({
    mutationFn: async (email: string) => sendAdminPasswordResetFn({ data: { email } }),
    onSuccess: () => toast.success("E-mail de redefinição de senha enviado"),
    onError: (err: Error) => toast.error(err.message || "Erro ao enviar redefinição de senha"),
  });

  return {
    users: query.data ?? [],
    loading: query.isLoading,
    error: query.error as Error | null,
    invite: invite.mutate,
    inviting: invite.isPending,
    toggleBanned: toggleBanned.mutate,
    resetPassword: resetPassword.mutate,
    refetch: query.refetch,
  };
}
