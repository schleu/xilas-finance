import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  getSession,
  onAuthStateChange,
  resetPasswordForEmail,
  signInWithPassword,
  signOut as signOutApi,
} from "@/features/auth/api/authApi";
import { AuthContext, type AuthContextValue } from "@/features/auth/hooks/authContext";

type Props = { children: ReactNode };

export function AuthProvider({ children }: Props) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [initError, setInitError] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};

    try {
      unsubscribe = onAuthStateChange((event, nextSession) => {
        if (!active) return;
        setSession(nextSession);
        setIsLoading(false);

        if (event === "SIGNED_OUT") {
          queryClient.clear();
        }
      });

      getSession()
        .then((initialSession) => {
          if (!active) return;
          setSession(initialSession);
          setIsLoading(false);
        })
        .catch(() => {
          if (!active) return;
          setSession(null);
          setIsLoading(false);
        });
    } catch (error) {
      const normalized =
        error instanceof Error ? error : new Error("Erro ao inicializar autenticação.");
      queueMicrotask(() => {
        if (!active) return;
        setInitError(normalized);
        setIsLoading(false);
      });
    }

    return () => {
      active = false;
      unsubscribe();
    };
  }, [queryClient]);

  if (initError) {
    throw initError;
  }

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithPassword(email, password);
  }, []);

  const signOut = useCallback(async () => {
    await signOutApi();
    setSession(null);
    queryClient.clear();
  }, [queryClient]);

  const requestPasswordReset = useCallback(async (email: string) => {
    await resetPasswordForEmail(email, `${window.location.origin}/login`);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isLoading,
      signIn,
      signOut,
      requestPasswordReset,
    }),
    [session, isLoading, signIn, signOut, requestPasswordReset],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
