import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Users, Plus, Ban, RotateCw, Mail, ShieldCheck, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMyRoles, useProfilesWithRoles } from "@/hooks/use-roles";
import { useAdminUsers } from "@/hooks/use-admin-users";
import { ROLE_LABELS } from "@/lib/roles";
import { emailRequiredSchema, nomeRequiredSchema, validate } from "@/lib/validators";
import { deriveUserStatus } from "@/lib/user-status";
import { z } from "zod";

export const Route = createFileRoute("/_authenticated/config-usuarios")({
  component: ConfigUsuariosPage,
});

const inviteSchema = z.object({ email: emailRequiredSchema, nome: nomeRequiredSchema });

function ConfigUsuariosPage() {
  const { isAdmin, loading: loadingMe } = useMyRoles();
  const { profiles, loading: loadingProfiles } = useProfilesWithRoles();
  const admin = useAdminUsers(isAdmin);
  const [showInvite, setShowInvite] = useState(false);
  const [form, setForm] = useState({ email: "", nome: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const loading = loadingMe || loadingProfiles || (isAdmin && admin.loading);

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    const result = validate(inviteSchema, form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    admin.invite({ email: form.email, nome: form.nome });
    setForm({ email: "", nome: "" });
    setShowInvite(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  // Cruza o diretório (profiles/roles, visível a todo staff) com os dados
  // só-admin (último acesso, bloqueado) quando disponíveis.
  const authById = new Map(admin.users.map((u) => [u.id, u]));

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Users className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
              Usuários
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Gestão de acesso ao sistema</p>
          </div>
        </div>
        {isAdmin && (
          <Button size="sm" onClick={() => setShowInvite(true)} className="gap-1.5">
            <Plus className="h-4 w-4" />
            Convidar usuário
          </Button>
        )}
      </div>

      {!isAdmin && (
        <Card className="border-amber-300/50 bg-amber-50/40">
          <CardContent className="flex items-center gap-3 py-4">
            <Lock className="h-4 w-4 text-amber-600 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              Você pode visualizar o diretório de usuários. Convidar, bloquear ou redefinir senha de
              outros usuários exige o papel <strong>Administrador Geral</strong>.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Diretório ({profiles.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {profiles.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Nenhum usuário cadastrado
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60">
                    <th className="text-left py-2 pr-4 text-xs text-muted-foreground font-medium">
                      Usuário
                    </th>
                    <th className="text-left py-2 pr-4 text-xs text-muted-foreground font-medium">
                      Papéis
                    </th>
                    <th className="text-left py-2 pr-4 text-xs text-muted-foreground font-medium">
                      Status
                    </th>
                    {isAdmin && (
                      <th className="text-right py-2 text-xs text-muted-foreground font-medium">
                        Ações
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((p) => {
                    const authInfo = authById.get(p.id);
                    return (
                      <tr key={p.id} className="border-b border-border/30">
                        <td className="py-3 pr-4">
                          <div className="font-medium">{p.nome ?? p.email ?? p.id}</div>
                          <div className="text-xs text-muted-foreground">{p.email}</div>
                          {authInfo?.last_sign_in_at && (
                            <div className="text-[10px] text-muted-foreground mt-0.5">
                              Último acesso:{" "}
                              {new Date(authInfo.last_sign_in_at).toLocaleString("pt-BR")}
                            </div>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex flex-wrap gap-1">
                            {p.roles.length === 0 ? (
                              <span className="text-xs text-muted-foreground">Sem papel</span>
                            ) : (
                              p.roles.map((r) => (
                                <Badge key={r} variant="outline" className="text-[10px]">
                                  {ROLE_LABELS[r]}
                                </Badge>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          {(() => {
                            const status = deriveUserStatus(p, authInfo);
                            if (status === "bloqueado")
                              return (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] border-red-300 text-red-700"
                                >
                                  Bloqueado
                                </Badge>
                              );
                            if (status === "inativo")
                              return (
                                <Badge variant="outline" className="text-[10px]">
                                  Inativo
                                </Badge>
                              );
                            if (status === "convite_pendente")
                              return (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] border-amber-300 text-amber-700"
                                >
                                  Convite pendente
                                </Badge>
                              );
                            return <Badge className="text-[10px]">Ativo</Badge>;
                          })()}
                        </td>
                        {isAdmin && (
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {p.email && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="gap-1.5"
                                  onClick={() => admin.resetPassword(p.email!)}
                                >
                                  <Mail className="h-3.5 w-3.5" />
                                  Redefinir senha
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="gap-1.5"
                                onClick={() =>
                                  admin.toggleBanned({
                                    targetUserId: p.id,
                                    banned: !authInfo?.banned,
                                  })
                                }
                              >
                                {authInfo?.banned ? (
                                  <RotateCw className="h-3.5 w-3.5" />
                                ) : (
                                  <Ban className="h-3.5 w-3.5" />
                                )}
                                {authInfo?.banned ? "Reativar" : "Bloquear"}
                              </Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-[11px] text-muted-foreground mt-4">
            Gerenciar quais papéis cada usuário tem é feito em{" "}
            <a
              href="/config-permissoes"
              className="text-primary underline-offset-2 hover:underline"
            >
              Permissões
            </a>
            .
          </p>
        </CardContent>
      </Card>

      <Dialog open={showInvite} onOpenChange={setShowInvite}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Convidar usuário</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <Label htmlFor="invite-nome">Nome</Label>
              <Input
                id="invite-nome"
                value={form.nome}
                onChange={(e) => setForm((p) => ({ ...p, nome: e.target.value }))}
              />
              {errors.nome && <p className="text-xs text-destructive mt-1">{errors.nome}</p>}
            </div>
            <div>
              <Label htmlFor="invite-email">E-mail</Label>
              <Input
                id="invite-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
            </div>
            <p className="text-[11px] text-muted-foreground">
              O convite é enviado por e-mail pelo próprio Supabase Auth — a pessoa define a senha ao
              aceitar. O usuário entra sem nenhum papel atribuído; atribua em Permissões depois que
              aceitar.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowInvite(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={admin.inviting}>
                {admin.inviting ? "Enviando..." : "Enviar convite"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
