"use client";

import { createContext, useContext, useState } from "react";
import type { Subscription } from "@/features/pagamento/plans";
import { CURRENT_USER } from "@/features/painel/user";

export type SessionUser = { name: string; email: string; role: string; office: string | null; subscription: Subscription };

type SessionValue = { user: SessionUser; signUp: (u: SessionUser) => void; subscribe: (s: Subscription) => void };

const SessionContext = createContext<SessionValue | null>(null);

/**
 * Utilizador da sessão, em memória: perde-se ao recarregar a página.
 * TODO(Supabase): sessão real do Supabase Auth e perfil em `contabilistas`.
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser>({ ...CURRENT_USER, office: "Paulo & Associados", subscription: { plan: "gabinete", billing: "mensal" } });
  const subscribe = (subscription: Subscription) => setUser((u) => ({ ...u, subscription }));
  return <SessionContext value={{ user, signUp: setUser, subscribe }}>{children}</SessionContext>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession deve ser usado dentro de <SessionProvider>");
  return ctx;
}
