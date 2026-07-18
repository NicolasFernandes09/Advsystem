import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logoSrc from "@/assets/logo.png";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({
    meta: [{ title: "Raissa dos Reis Tavares — Advocacia" }],
  }),
});

function LoginPage() {
  const { user, loading, signIn, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    if (isSignUp) {
      const { error } = await signUp(email, password);
      if (error) setError(error.message);
      else setMessage("Verifique seu e-mail para confirmar o cadastro.");
    } else {
      const { error } = await signIn(email, password);
      if (error) setError(error.message);
    }

    setSubmitting(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="relative w-full max-w-[420px]">
        {/* Logo */}
        <div className="mb-10 flex justify-center">
          <img
            src={logoSrc}
            alt="Raissa dos Reis Tavares — Advocacia"
            className="h-48 w-auto object-contain"
          />
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border bg-card p-9 shadow-[0_2px_24px_-4px_rgba(26,24,22,0.06)]">
          <h2 className="font-heading text-center text-xl font-normal text-card-foreground">
            {isSignUp ? "Criar conta" : "Acessar o sistema"}
          </h2>
          <p className="mt-1.5 text-center text-xs text-muted-foreground">
            {isSignUp
              ? "Preencha os dados para criar sua conta"
              : "Insira suas credenciais para continuar"}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-medium tracking-wide text-muted-foreground">
                E-mail
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11 rounded-lg border-border bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus-visible:border-primary focus-visible:ring-primary/20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-medium tracking-wide text-muted-foreground">
                Senha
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

            {error && <p className="text-center text-xs text-destructive">{error}</p>}
            {message && <p className="text-center text-xs text-emerald-700">{message}</p>}

            <Button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-lg bg-primary text-sm font-medium tracking-wide text-primary-foreground transition-colors hover:bg-[#9F722A] disabled:opacity-50"
            >
              {submitting ? "Carregando..." : isSignUp ? "Cadastrar" : "Entrar"}
            </Button>
          </form>

          <div className="mt-7 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-[10px] tracking-widest text-muted-foreground/50">OU</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            {isSignUp ? "Já possui uma conta?" : "Não possui uma conta?"}{" "}
            <button
              type="button"
              onClick={() => { setIsSignUp(!isSignUp); setError(""); setMessage(""); }}
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              {isSignUp ? "Entrar" : "Cadastrar"}
            </button>
          </p>
        </div>

        <p className="mt-10 text-center text-[10px] tracking-[0.2em] text-muted-foreground/50">
          SISTEMA INTERNO · RAISSA DOS REIS TAVARES ADVOCACIA
        </p>
      </div>
    </div>
  );
}
