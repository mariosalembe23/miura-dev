"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AUTH_FIELD, AUTH_TITLE, AuthShell } from "./auth-shell";
import { PasswordInput } from "./password-input";
import { useSession } from "./session";
import { CodeInput } from "@/features/conta/two-factor";
import { verifyTotp } from "@/lib/auth/totp";

/**
 * DEMONSTRAÇÃO: entra sem verificar credenciais.
 * TODO(Supabase): Supabase Auth (signInWithPassword) numa Server Action.
 */
export function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { mfa, redeemRecoveryCode, signIn } = useSession();
  const [step, setStep] = useState<"password" | "code">("password");
  const [code, setCode] = useState("");

  function enter() {
    signIn(email);
    toast.success("Sessão iniciada");
    router.push("/painel");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Indique um email válido.");
    if (!password) return setError("Indique a palavra-passe.");
    setError(null);
    setBusy(true);
    window.setTimeout(() => {
      // TODO(Supabase): depois de signInWithPassword, se aal2 for exigido, mfa.challenge + mfa.verify.
      // O painel mostra a configuração inicial enquanto faltar confirmar o email, a empresa ou o balancete.
      if (mfa) {
        setBusy(false);
        setStep("code");
      } else enter();
    }, 700);
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    if (!mfa) return enter();
    const clean = code.trim();
    const ok = /^\d{6}$/.test(clean) ? await verifyTotp(mfa.secret, clean, Math.floor(Date.now() / 1000)) : redeemRecoveryCode(clean);
    if (!ok) return setError("Código incorrecto, expirado ou já usado.");
    setError(null);
    setBusy(true);
    enter();
  }

  if (step === "code")
    return (
      <AuthShell
        aside={
          <button type="button" onClick={() => (setStep("password"), setCode(""), setError(null))} className="cursor-pointer font-medium text-brand-700 hover:underline">
            Voltar
          </button>
        }
      >
        <form onSubmit={submitCode} className="intro space-y-5" noValidate>
          <div className="pb-3">
            <h1 className={AUTH_TITLE}>Verificação em dois passos</h1>
            <p className="mt-2.5 text-[16px] text-neutral-500">Escreva o código de 6 dígitos da aplicação de autenticação. Sem o telemóvel, use um código de recuperação.</p>
          </div>
          <Field>
            <FieldLabel htmlFor="a-code">Código</FieldLabel>
            <CodeInput id="a-code" value={code} onChange={setCode} allowRecovery />
          </Field>
          {error && <FieldError>{error}</FieldError>}
          <Button type="submit" size="lg" className="h-14 w-full text-[16px]" disabled={busy || code.trim().length < 6}>
            {busy && <HugeiconsIcon icon={Loading03Icon} size={18} className="animate-spin" />}
            Confirmar
          </Button>
        </form>
      </AuthShell>
    );

  return (
    <AuthShell
      aside={
        <>
          <span className="hidden sm:inline">Ainda não tem conta?</span>
          <Link href="/criar-conta" className="font-medium text-brand-700 hover:underline">
            Criar conta
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="intro space-y-5" noValidate>
        <div className="pb-3">
          <h1 className={AUTH_TITLE}>Entrar no MIURA</h1>
          <p className="mt-2.5 text-[16px] text-neutral-500">Continue o trabalho das suas empresas.</p>
        </div>
        <Field>
          <FieldLabel htmlFor="a-email">Email</FieldLabel>
          <Input id="a-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="nome@gabinete.ao" className={AUTH_FIELD} />
        </Field>
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="a-pw">Palavra-passe</FieldLabel>
            <Link href="/recuperar-acesso" className="text-right text-[14px] text-brand-700 hover:underline">
              Esqueci-me
            </Link>
          </div>
          <PasswordInput id="a-pw" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="A sua palavra-passe" />
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg" className="h-14 w-full text-[16px]" disabled={busy}>
          {busy && <HugeiconsIcon icon={Loading03Icon} size={18} className="animate-spin" />}
          Entrar
        </Button>
      </form>
    </AuthShell>
  );
}
