"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon, Loading03Icon, ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Mode = "entrar" | "criar";

const POINTS = [
  "Lê, valida e classifica facturas de compras e vendas",
  "Só sugere contas que existem no seu plano",
  "Nada é aprovado sem a sua revisão",
  "Mapas em Excel prontos para o Primavera",
];

/**
 * DEMONSTRAÇÃO: entra sem verificar credenciais.
 * TODO(Supabase): Supabase Auth (signInWithPassword / signUp) numa Server Action.
 */
export function SignIn() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get("modo") === "criar" ? "criar" : "entrar");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "criar" && name.trim().length < 3) return setError("Indique o seu nome.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Indique um email válido.");
    if (password.length < (mode === "criar" ? 10 : 1)) return setError(mode === "criar" ? "A palavra-passe deve ter pelo menos 10 caracteres." : "Indique a palavra-passe.");
    setError(null);
    setBusy(true);
    window.setTimeout(() => {
      toast.success(mode === "criar" ? "Conta criada" : "Sessão iniciada", { description: mode === "criar" ? "Registe a primeira empresa para começar." : undefined });
      router.push(mode === "criar" ? "/empresas" : "/painel");
    }, 700);
  }

  return (
    <div className="flex min-h-dvh gap-2 p-2">
      <main className="flex flex-1 flex-col rounded-[16px] border border-neutral-200 bg-surface">
        <header className="flex items-center justify-between px-6 py-5 sm:px-10">
          <Logo className="h-[22px] text-night" />
          <ThemeToggle />
        </header>
        <div className="flex flex-1 items-center justify-center px-6 pb-16">
          <form onSubmit={submit} className="intro w-full max-w-[400px] space-y-5" noValidate>
            <div>
              <h1 className="text-[30px] leading-tight font-medium">{mode === "entrar" ? "Entrar no MIURA" : "Criar conta"}</h1>
              <p className="mt-1.5 text-[16px] text-neutral-500">
                {mode === "entrar" ? "Continue o trabalho das suas empresas." : "Conta gratuita para o seu gabinete de contabilidade."}
              </p>
            </div>

            <div role="tablist" className="grid grid-cols-2 rounded-[12px] bg-neutral-100 p-1">
              {(["entrar", "criar"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => {
                    setMode(m);
                    setError(null);
                  }}
                  className={cn(
                    "h-9 cursor-pointer rounded-[9px] text-[14px] font-medium transition-colors",
                    mode === m ? "bg-surface text-night shadow-[0_1px_2px_rgba(0,0,0,0.06)]" : "text-neutral-500 hover:text-night",
                  )}
                >
                  {m === "entrar" ? "Entrar" : "Criar conta"}
                </button>
              ))}
            </div>

            {mode === "criar" && (
              <Field>
                <FieldLabel htmlFor="a-name">Nome completo</FieldLabel>
                <Input id="a-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </Field>
            )}
            <Field>
              <FieldLabel htmlFor="a-email">Email</FieldLabel>
              <Input id="a-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="nome@gabinete.ao" />
            </Field>
            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="a-pw">Palavra-passe</FieldLabel>
                {mode === "entrar" && (
                  <button type="button" onClick={() => toast.info("Recuperar acesso", { description: "Enviaremos um link para o seu email." })} className="cursor-pointer text-[14px] text-brand-700 hover:underline">
                    Esqueci-me
                  </button>
                )}
              </div>
              <div className="relative">
                <Input
                  id="a-pw"
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "entrar" ? "current-password" : "new-password"}
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Esconder palavra-passe" : "Mostrar palavra-passe"}
                  className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-[8px] text-neutral-500 hover:bg-neutral-100 hover:text-night"
                >
                  <HugeiconsIcon icon={show ? ViewOffIcon : ViewIcon} size={17} />
                </button>
              </div>
            </Field>
            {error && <FieldError>{error}</FieldError>}
            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy && <HugeiconsIcon icon={Loading03Icon} size={18} className="animate-spin" />}
              {mode === "entrar" ? "Entrar" : "Criar conta"}
            </Button>
            <p className="text-center text-[13px] text-neutral-500">Demonstração: qualquer email e palavra-passe entram.</p>
          </form>
        </div>
      </main>

      <aside className="hidden w-[44%] max-w-[620px] flex-col justify-between rounded-[16px] border border-neutral-200 bg-neutral-50 p-10 lg:flex">
        <p className="text-[14px] text-neutral-500">Super Dados &amp; IA</p>
        <div>
          <h2 className="max-w-md text-[34px] leading-tight font-medium">O trabalho repetitivo fica com o MIURA. As decisões ficam consigo.</h2>
          <ul className="mt-8 space-y-3">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[16px] text-neutral-700">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={19} className="shrink-0 text-brand-600" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[13px] text-neutral-500">Plano de contas baseado no PGC angolano · IVA 14%</p>
      </aside>
    </div>
  );
}
