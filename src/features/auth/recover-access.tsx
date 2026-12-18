"use client";

import Link from "next/link";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AUTH_FIELD, AUTH_TITLE, AuthShell } from "./auth-shell";

/**
 * DEMONSTRAÇÃO: não envia email.
 * TODO(Supabase): supabase.auth.resetPasswordForEmail(email, { redirectTo: "/nova-palavra-passe" }) numa Server Action.
 * A resposta é sempre a mesma, exista ou não a conta, para não revelar que emails estão registados.
 */
export function RecoverAccess() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Indique um email válido.");
    setError(null);
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      setSent(true);
    }, 700);
  }

  const aside = (
    <>
      <span className="hidden sm:inline">Lembrou-se?</span>
      <Link href="/entrar" className="font-medium text-brand-700 hover:underline">
        Entrar
      </Link>
    </>
  );

  if (sent)
    return (
      <AuthShell aside={aside}>
        <div className="intro space-y-5">
          <span className="grid size-14 place-items-center rounded-[12px] bg-brand-50 text-brand-700">
            <HugeiconsIcon icon={Mail01Icon} size={26} />
          </span>
          <div>
            <h1 className={AUTH_TITLE}>Verifique o seu email</h1>
            <p className="mt-2.5 text-[16px] text-neutral-500">
              Se existir uma conta com <span className="font-medium text-night">{email}</span>, enviámos um link para definir uma nova palavra-passe. O link é válido durante 1
              hora. Veja também a pasta de spam.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="lg" className="h-14 px-6 text-[16px]">
              <Link href="/entrar">Voltar a entrar</Link>
            </Button>
            <Button variant="outline" size="lg" className="h-14 px-6 text-[16px]" onClick={() => setSent(false)}>
              Usar outro email
            </Button>
          </div>
          <p className="text-[14px] text-neutral-500">
            Perdeu o telemóvel da verificação em dois passos? Entre com um código de recuperação. Sem códigos, fale com o{" "}
            <Link href="/ajuda" className="text-brand-700 hover:underline">
              suporte do MIURA
            </Link>
            .
          </p>
        </div>
      </AuthShell>
    );

  return (
    <AuthShell aside={aside}>
      <form onSubmit={submit} className="intro space-y-5" noValidate>
        <div className="pb-3">
          <h1 className={AUTH_TITLE}>Recuperar acesso</h1>
          <p className="mt-2.5 text-[16px] text-neutral-500">Indique o email da conta. Enviamos um link para definir uma nova palavra-passe.</p>
        </div>
        <Field>
          <FieldLabel htmlFor="r-email">Email</FieldLabel>
          <Input id="r-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="nome@gabinete.ao" className={AUTH_FIELD} />
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg" className="h-14 w-full text-[16px]" disabled={busy}>
          {busy && <HugeiconsIcon icon={Loading03Icon} size={18} className="animate-spin" />}
          Enviar link
        </Button>
      </form>
    </AuthShell>
  );
}
