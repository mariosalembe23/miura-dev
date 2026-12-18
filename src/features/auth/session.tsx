"use client";

import { createContext, useContext, useState } from "react";
import { getPlan, planPrice, type Subscription } from "@/features/pagamento/plans";
import { SEED_BILLING, addPeriod, dayBefore, type BillingState, type PaymentMethod } from "@/features/pagamento/billing";
import { CURRENT_USER } from "@/features/painel/user";

export type SessionUser = { name: string; email: string; role: string; office: string | null; subscription: Subscription };

/**
 * O que falta configurar depois de entrar. `null` quando está tudo feito.
 * Pedido a cada entrada até ficar completo (primeira, segunda, …).
 */
export type Setup = { emailVerified: boolean; needsEmpresa: boolean; balancete: "pendente" | "feito" | "sem_balancete" };

/** Verificação em dois passos (TOTP) activa na conta. */
export type Mfa = { secret: string; recoveryCodes: { code: string; usedAt: string | null }[]; enabledAt: string };

type SessionValue = {
  user: SessionUser;
  mfa: Mfa | null;
  signUp: (u: SessionUser) => void;
  /** Primeira subscrição, paga no registo. */
  subscribe: (s: Subscription, method?: PaymentMethod) => void;
  billing: BillingState;
  /** Muda o plano ou o período; o novo valor aplica-se na próxima renovação. */
  changePlan: (s: Subscription) => void;
  setPaymentMethod: (m: PaymentMethod) => void;
  cancelSubscription: () => void;
  resumeSubscription: () => void;
  enableMfa: (secret: string, recoveryCodes: string[]) => void;
  disableMfa: () => void;
  replaceRecoveryCodes: (codes: string[]) => void;
  /** Gasta um código de recuperação; devolve false se não existir ou já tiver sido usado. */
  redeemRecoveryCode: (code: string) => boolean;
  signOut: () => void;
  setup: Setup | null;
  /** DEMONSTRAÇÃO: o email da conta de exemplo entra com tudo feito; outro email entra como conta nova. */
  signIn: (email: string) => void;
  completeSetup: (patch: Partial<Setup>) => void;
  /** Muda a cada entrada: a configuração inicial recomeça só com o que falta. */
  sessionKey: number;
};

const SessionContext = createContext<SessionValue | null>(null);

/**
 * Utilizador da sessão, em memória: perde-se ao recarregar a página.
 * TODO(Supabase): sessão real do Supabase Auth e perfil em `contabilistas`;
 * a verificação em dois passos passa a ser Supabase Auth MFA (mfa.enroll / challenge / verify),
 * com o segredo guardado só no servidor.
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser>({ ...CURRENT_USER, office: "Paulo & Associados", subscription: { plan: "gabinete", billing: "mensal" } });
  const [mfa, setMfa] = useState<Mfa | null>(null);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [sessionKey, setSessionKey] = useState(0);
  const [billing, setBilling] = useState<BillingState>(SEED_BILLING);
  const FRESH: Setup = { emailVerified: false, needsEmpresa: true, balancete: "pendente" };
  const done = (x: Setup) => x.emailVerified && !x.needsEmpresa && x.balancete !== "pendente";
  const norm = (c: string) => c.trim().toUpperCase().replace(/\s/g, "");

  const value: SessionValue = {
    user,
    mfa,
    // A empresa é registada no próprio registo; ficam o email e o balancete.
    signUp: (u) => {
      setUser(u);
      setSetup({ emailVerified: false, needsEmpresa: false, balancete: "pendente" });
    },
    // TODO(pagamentos): tudo isto passa a Server Actions; a subscrição só muda com a confirmação do prestador.
    subscribe: (subscription, method = { kind: "express", phone: "" }) => {
      setUser((u) => ({ ...u, subscription }));
      const today = new Date().toISOString().slice(0, 10);
      const renewsAt = addPeriod(today, subscription.billing);
      const amountCents = planPrice(getPlan(subscription.plan), subscription.billing) ?? 0;
      setBilling({
        status: "activa",
        startedAt: today,
        renewsAt,
        method,
        payments: [
          {
            id: crypto.randomUUID(),
            date: today,
            plan: subscription.plan,
            billing: subscription.billing,
            periodStart: today,
            periodEnd: dayBefore(renewsAt),
            amountCents,
            method: method.kind,
            status: "pago",
            receipt: `MIURA-${today.slice(0, 4)}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
          },
        ],
      });
    },
    billing,
    changePlan: (subscription) => setUser((u) => ({ ...u, subscription })),
    setPaymentMethod: (method) => setBilling((b) => ({ ...b, method })),
    cancelSubscription: () => setBilling((b) => ({ ...b, status: "cancelada" })),
    resumeSubscription: () => setBilling((b) => ({ ...b, status: "activa" })),
    enableMfa: (secret, codes) =>
      setMfa({ secret, recoveryCodes: codes.map((code) => ({ code, usedAt: null })), enabledAt: new Date().toISOString() }),
    disableMfa: () => setMfa(null),
    replaceRecoveryCodes: (codes) => setMfa((m) => (m ? { ...m, recoveryCodes: codes.map((code) => ({ code, usedAt: null })) } : m)),
    redeemRecoveryCode: (code) => {
      const hit = mfa?.recoveryCodes.find((r) => r.code === norm(code) && !r.usedAt);
      if (!hit) return false;
      setMfa((m) => (m ? { ...m, recoveryCodes: m.recoveryCodes.map((r) => (r.code === hit.code ? { ...r, usedAt: new Date().toISOString() } : r)) } : m));
      return true;
    },
    // TODO(Supabase): supabase.auth.signOut() numa Server Action.
    signOut: () => {},
    setup,
    sessionKey,
    // TODO(Supabase): o estado vem da conta (email_confirmed_at, membros_empresa, balancetes).
    signIn: (email) => {
      const e = email.trim().toLowerCase();
      setSessionKey((k) => k + 1);
      if (e === CURRENT_USER.email) {
        setUser((u) => (u.email === CURRENT_USER.email ? u : { ...CURRENT_USER, office: "Paulo & Associados", subscription: { plan: "gabinete", billing: "mensal" } }));
        setSetup(null);
      } else if (e !== user.email.toLowerCase()) {
        const local = e.split("@")[0].replace(/[._-]+/g, " ");
        setUser({ name: local.replace(/\b\w/g, (c) => c.toUpperCase()), email: e, role: "Contabilista", office: null, subscription: { plan: "gabinete", billing: "mensal" } });
        setSetup(FRESH);
      }
      // O mesmo email de antes: mantém o que já foi feito.
    },
    completeSetup: (patch) =>
      setSetup((x) => {
        if (!x) return x;
        const next = { ...x, ...patch };
        return done(next) ? null : next;
      }),
  };
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession deve ser usado dentro de <SessionProvider>");
  return ctx;
}
