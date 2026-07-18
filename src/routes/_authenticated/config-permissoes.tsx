import { createFileRoute } from "@tanstack/react-router";
import { Shield, ShieldCheck, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useMyRoles, useProfilesWithRoles } from "@/hooks/use-roles";
import { APP_ROLES, ROLE_LABELS } from "@/lib/roles";

export const Route = createFileRoute("/_authenticated/config-permissoes")({
  component: PermissoesPage,
});

function PermissoesPage() {
  const { isAdmin, loading: loadingMe } = useMyRoles();
  const { profiles, loading, assignRole, removeRole } = useProfilesWithRoles();

  if (loading || loadingMe) {
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  function handleToggle(userId: string, role: (typeof APP_ROLES)[number], checked: boolean) {
    if (checked) assignRole(userId, role);
    else removeRole(userId, role);
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Shield className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            Permissões
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Perfis e níveis de acesso dos usuários do sistema
          </p>
        </div>
      </div>

      {!isAdmin && (
        <Card className="border-amber-300/50 bg-amber-50/40">
          <CardContent className="flex items-center gap-3 py-4">
            <Lock className="h-4 w-4 text-amber-600 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              Você pode visualizar os perfis atribuídos, mas apenas um{" "}
              <strong>Administrador Geral</strong> pode atribuir ou remover papéis.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Usuários e Papéis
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
                    {APP_ROLES.map((role) => (
                      <th
                        key={role}
                        className="text-center py-2 px-2 text-xs text-muted-foreground font-medium whitespace-nowrap"
                      >
                        {ROLE_LABELS[role]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((p) => (
                    <tr key={p.id} className="border-b border-border/30">
                      <td className="py-3 pr-4">
                        <div className="font-medium">{p.nome ?? p.email ?? p.id}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-muted-foreground">{p.email}</span>
                          {!p.ativo && (
                            <Badge variant="outline" className="text-[9px]">
                              Inativo
                            </Badge>
                          )}
                        </div>
                      </td>
                      {APP_ROLES.map((role) => (
                        <td key={role} className="text-center py-3 px-2">
                          <Checkbox
                            checked={p.roles.includes(role)}
                            disabled={!isAdmin}
                            onCheckedChange={(checked) =>
                              handleToggle(p.id, role, checked === true)
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
