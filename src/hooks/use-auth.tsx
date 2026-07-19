import { useState, useEffect, useCallback, createContext, useContext, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";

// Fase 6 — cadastro público fechado: `signUp` foi removido deste hook de
// propósito (SEC-006 do RELATORIO_FINAL_FASE5.md). A única forma de criar
// conta agora é convite via Gestão de Usuários (src/lib/admin-users.ts,
// que exige o chamador já ser admin). Isto fecha o caminho pela UI, mas
// `supabase.auth.signUp` continua existindo na API do Supabase Auth em si —
// o fechamento definitivo é desligar "Allow new users to sign up" em
// Authentication → Providers → Email no painel do Supabase (fora do
// código, ver DEPLOY.md).

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  updatePassword: (password: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      // Auditoria de login: best-effort, client-side (Supabase Auth não
      // expõe hook server-side sem Edge Functions). Nunca bloqueia o fluxo
      // de autenticação — erro de log não pode impedir o login. SIGNED_OUT
      // não é tratado aqui porque a sessão já vem nula nesse evento (ver
      // signOut() abaixo, que registra antes de encerrar a sessão).
      if (event === "SIGNED_IN" && session?.user) {
        void supabase
          .from("login_audit")
          .insert({
            user_id: session.user.id,
            evento: "signed_in",
            user_agent: navigator.userAgent,
          } as never)
          .then(({ error }) => {
            if (error) console.error("Falha ao registrar auditoria de login", error);
          });
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? new Error(error.message) : null };
  }, []);

  const signOut = useCallback(async () => {
    if (user) {
      // Precisa ser gravado ANTES de encerrar a sessão: a policy de RLS de
      // login_audit exige auth.uid() = user_id, e depois do signOut não há
      // mais sessão autenticada para satisfazer o check.
      const { error } = await supabase.from("login_audit").insert({
        user_id: user.id,
        evento: "signed_out",
        user_agent: navigator.userAgent,
      } as never);
      if (error) console.error("Falha ao registrar auditoria de logout", error);
    }
    await supabase.auth.signOut();
  }, [user]);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error ? new Error(error.message) : null };
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return { error: error ? new Error(error.message) : null };
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, session, loading, signIn, signOut, resetPassword, updatePassword }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
