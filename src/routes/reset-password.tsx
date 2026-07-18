import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logoSrc from "@/assets/logo.png";

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
  head: () => ({
    meta: [{ title: "Redefinir senha — Raissa dos Reis Tavares Advocacia" }],
  }),
});

function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const [ready, setReady] = useState(false);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // O link do e-mail de recuperação faz o Supabase criar uma sessão
    // temporária de "recovery" automaticamente ao carregar a página.
    supabase.auth.getSession().then(({ data }) => {
      setHasRecoverySession(!!data.session);
      setReady(true);
    });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setSubmitting(true);
    const { error } = await updatePassword(password);
    setSubmitting(false);

    if (error) setError(error.message);
    else setDone(true);
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (done) return <Navigate to="/login" />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="relative w-full max-w-[420px]">
        <div className="mb-10 flex justify-center">
          <img
            src={logoSrc}
            alt="Raissa dos Reis Tavares — Advocacia"
            className="h-48 w-auto object-contain"
          />
        </div>

        <div className="rounded-2xl border border-border bg-card p-9 shadow-[0_2px_24px_-4px_rgba(26,24,22,0.06)]">
          <h2 className="font-heading text-center text-xl font-normal text-card-foreground">
            Definir nova senha
          </h2>

          {!hasRecoverySession ? (
            <p className="mt-4 text-center text-xs text-muted-foreground">
              Link de recuperação inválido ou expirado. Solicite um novo link na tela de login.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-xs font-medium tracking-wide text-muted-foreground"
                >
                  Nova senha
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="h-11 rounded-lg border-border bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-primary/20"
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="confirmPassword"
                  className="text-xs font-medium tracking-wide text-muted-foreground"
                >
                  Confirmar senha
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="h-11 rounded-lg border-border bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-primary/20"
                />
              </div>

              {error && <p className="text-center text-xs text-destructive">{error}</p>}

              <Button
                type="submit"
                disabled={submitting}
                className="h-11 w-full rounded-lg bg-primary text-sm font-medium tracking-wide text-primary-foreground transition-colors hover:bg-[#9F722A] disabled:opacity-50"
              >
                {submitting ? "Salvando..." : "Salvar nova senha"}
              </Button>
            </form>
          )}
        </div>

        <p className="mt-10 text-center text-[10px] tracking-[0.2em] text-muted-foreground/50">
          SISTEMA INTERNO · RAISSA DOS REIS TAVARES ADVOCACIA
        </p>
      </div>
    </div>
  );
}
