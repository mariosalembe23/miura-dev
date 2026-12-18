"use client";

import { useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { ShieldKeyIcon } from "@hugeicons/core-free-icons";
import { Group, StatusPill } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { OtpInput } from "@/components/otp-input";
import { useSession } from "@/features/auth/session";
import { generateRecoveryCodes, generateSecret, otpauthUrl, verifyTotp } from "@/lib/auth/totp";
import { formatDateLong } from "@/lib/format";

const now = () => Math.floor(Date.now() / 1000);

/**
 * Código de 6 algarismos em quadrados. Com `allowRecovery`, pode trocar-se por um código de recuperação (XXXX-XXXX).
 */
export function CodeInput({ id, value, onChange, allowRecovery = false, invalid }: { id: string; value: string; onChange: (v: string) => void; allowRecovery?: boolean; invalid?: boolean }) {
  const [recovery, setRecovery] = useState(false);
  const toggle = () => {
    setRecovery((r) => !r);
    onChange("");
  };
  return (
    <div className="space-y-2.5">
      {recovery ? (
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase().slice(0, 9))}
          autoComplete="off"
          autoFocus
          placeholder="XXXX-XXXX"
          aria-invalid={invalid || undefined}
          className="h-14 text-center font-mono text-[20px] tracking-[0.2em] placeholder:tracking-[0.2em]"
        />
      ) : (
        <OtpInput id={id} value={value} onChange={onChange} invalid={invalid} />
      )}
      {allowRecovery && (
        <button type="button" onClick={toggle} className="cursor-pointer text-[14px] font-medium text-brand-700 hover:underline">
          {recovery ? "Usar o código da aplicação" : "Usar um código de recuperação"}
        </button>
      )}
    </div>
  );
}

function RecoveryCodes({ codes }: { codes: { code: string; usedAt: string | null }[] }) {
  const text = codes.filter((c) => !c.usedAt).map((c) => c.code).join("\n");
  function download() {
    const blob = new Blob([`Códigos de recuperação do MIURA\nCada código só pode ser usado uma vez.\n\n${text}\n`], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "miura-codigos-recuperacao.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <div className="space-y-3">
      <ul className="grid grid-cols-2 gap-2 rounded-[12px] border border-neutral-200 bg-neutral-50 p-3 font-mono text-[15px] tabular-nums">
        {codes.map((c) => (
          <li key={c.code} className={c.usedAt ? "text-neutral-400 line-through" : ""}>
            {c.code}
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigator.clipboard.writeText(text).then(() => toast.success("Códigos copiados"))}
        >
          Copiar
        </Button>
        <Button variant="outline" size="sm" onClick={download}>
          Descarregar .txt
        </Button>
      </div>
    </div>
  );
}

type Setup = { secret: string; qr: string; codes: string[]; step: "scan" | "codes" };

/**
 * Verificação em dois passos com uma aplicação de autenticação (TOTP).
 * DEMONSTRAÇÃO: o segredo fica em memória no browser.
 * TODO(Supabase): supabase.auth.mfa.enroll({ factorType: "totp" }) devolve o QR e o segredo;
 * challenge + verify confirmam o código; unenroll desactiva. Nada disto fica no cliente.
 */
export function TwoFactor({ delay }: { delay?: number }) {
  const { user, mfa, enableMfa, disableMfa, replaceRecoveryCodes, redeemRecoveryCode } = useSession();
  const [setup, setSetup] = useState<Setup | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<"disable" | "regenerate" | null>(null);
  const [newCodes, setNewCodes] = useState<string[] | null>(null);

  async function start() {
    const secret = generateSecret();
    const qr = await QRCode.toDataURL(otpauthUrl(secret, user.email), { margin: 1, width: 220, color: { dark: "#0b0b0d", light: "#ffffff" } });
    setCode("");
    setError(null);
    setSetup({ secret, qr, codes: generateRecoveryCodes(), step: "scan" });
  }

  async function verifySetup() {
    if (!setup) return;
    setBusy(true);
    const ok = await verifyTotp(setup.secret, code, now());
    setBusy(false);
    if (!ok) return setError("Código incorrecto ou expirado. Use o código que aparece agora na aplicação.");
    setError(null);
    setSetup({ ...setup, step: "codes" });
  }

  function finish() {
    if (!setup) return;
    enableMfa(setup.secret, setup.codes);
    setSetup(null);
    toast.success("Verificação em dois passos activada", { description: "Na próxima entrada pedimos o código da aplicação." });
  }

  /** Confirma a identidade com um código da aplicação ou um código de recuperação. */
  async function checkIdentity() {
    if (!mfa) return false;
    const clean = code.trim();
    if (/^\d{6}$/.test(clean)) return verifyTotp(mfa.secret, clean, now());
    return redeemRecoveryCode(clean);
  }

  async function confirmAction() {
    setBusy(true);
    const ok = await checkIdentity();
    setBusy(false);
    if (!ok) return setError("Código incorrecto, expirado ou já usado.");
    setError(null);
    if (confirm === "disable") {
      disableMfa();
      setConfirm(null);
      toast.success("Verificação em dois passos desactivada");
    } else {
      const codes = generateRecoveryCodes();
      replaceRecoveryCodes(codes);
      setNewCodes(codes);
      setConfirm(null);
      toast.success("Códigos de recuperação substituídos", { description: "Os códigos antigos deixaram de funcionar." });
    }
  }

  const left = mfa?.recoveryCodes.filter((c) => !c.usedAt).length ?? 0;

  return (
    <Group title="Segurança" icon={ShieldKeyIcon} delay={delay}>
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4">
        <div className="min-w-0 max-w-xl">
          <p className="flex flex-wrap items-center gap-2 text-[15px] font-medium">
            Verificação em dois passos
            {mfa ? <StatusPill tone="green">Activa</StatusPill> : <StatusPill tone="gray">Desactivada</StatusPill>}
          </p>
          <p className="mt-0.5 text-[14px] text-neutral-500">
            {mfa
              ? `Activa desde ${formatDateLong(mfa.enabledAt)}. Ao entrar, além da palavra-passe, pedimos o código da aplicação de autenticação. ${left} de ${mfa.recoveryCodes.length} códigos de recuperação por usar.`
              : "Protege as empresas dos seus clientes: ao entrar, além da palavra-passe, pedimos um código de 6 dígitos da aplicação de autenticação (Google Authenticator, Microsoft Authenticator, 1Password…)."}
          </p>
        </div>
        {mfa ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => (setCode(""), setError(null), setConfirm("regenerate"))}>
              Novos códigos de recuperação
            </Button>
            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700" onClick={() => (setCode(""), setError(null), setConfirm("disable"))}>
              Desactivar
            </Button>
          </div>
        ) : (
          <Button size="sm" onClick={start}>
            Activar
          </Button>
        )}
      </div>

      {/* Activação */}
      <Dialog open={!!setup} onOpenChange={(o) => !o && setSetup(null)}>
        <DialogContent className="sm:max-w-md">
          {setup?.step === "scan" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                verifySetup();
              }}
              className="space-y-5"
            >
              <DialogHeader>
                <DialogTitle className="text-[18px]">Activar a verificação em dois passos</DialogTitle>
                <DialogDescription className="text-[15px]">1. Leia o código QR com a aplicação de autenticação do telemóvel.</DialogDescription>
              </DialogHeader>
              <div className="flex flex-col items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- imagem gerada no browser (data URL) */}
                <img src={setup.qr} alt="Código QR para a aplicação de autenticação" width={180} height={180} className="rounded-[10px] border border-neutral-200 bg-white p-2" />
                <div className="w-full text-center">
                  <p className="text-[13px] text-neutral-500">Ou escreva esta chave na aplicação</p>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(setup.secret).then(() => toast.success("Chave copiada"))}
                    className="mt-1 cursor-pointer rounded-[6px] px-2 py-1 font-mono text-[14px] break-all text-night hover:bg-neutral-100"
                    title="Copiar"
                  >
                    {setup.secret.match(/.{1,4}/g)?.join(" ")}
                  </button>
                </div>
              </div>
              <Field>
                <FieldLabel htmlFor="mfa-code">2. Escreva o código de 6 dígitos que a aplicação mostra</FieldLabel>
                <CodeInput id="mfa-code" value={code} onChange={setCode} />
                {error && <FieldError>{error}</FieldError>}
              </Field>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setSetup(null)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={code.length !== 6 || busy}>
                  Verificar
                </Button>
              </DialogFooter>
            </form>
          )}
          {setup?.step === "codes" && (
            <div className="space-y-5">
              <DialogHeader>
                <DialogTitle className="text-[18px]">Guarde os códigos de recuperação</DialogTitle>
                <DialogDescription className="text-[15px]">
                  Se perder o telemóvel, entra com um destes códigos. Cada um só serve uma vez. Guarde-os num sítio seguro: não voltamos a mostrá-los.
                </DialogDescription>
              </DialogHeader>
              <RecoveryCodes codes={setup.codes.map((c) => ({ code: c, usedAt: null }))} />
              <DialogFooter>
                <Button onClick={finish}>Já guardei, activar</Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Desactivar ou gerar novos códigos: pede um código para confirmar */}
      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="sm:max-w-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              confirmAction();
            }}
            className="space-y-5"
          >
            <DialogHeader>
              <DialogTitle className="text-[18px]">
                {confirm === "disable" ? "Desactivar a verificação em dois passos?" : "Gerar novos códigos de recuperação?"}
              </DialogTitle>
              <DialogDescription className="text-[15px]">
                {confirm === "disable"
                  ? "A conta fica protegida só pela palavra-passe. Para confirmar, escreva o código da aplicação ou um código de recuperação."
                  : "Os códigos actuais deixam de funcionar. Para confirmar, escreva o código da aplicação ou um código de recuperação."}
              </DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel htmlFor="mfa-confirm">Código</FieldLabel>
              <CodeInput id="mfa-confirm" value={code} onChange={setCode} allowRecovery />
              {error && <FieldError>{error}</FieldError>}
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setConfirm(null)}>
                Cancelar
              </Button>
              <Button type="submit" variant={confirm === "disable" ? "destructive" : "default"} disabled={code.trim().length < 6 || busy}>
                {confirm === "disable" ? "Desactivar" : "Gerar novos"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Novos códigos gerados */}
      <Dialog open={!!newCodes} onOpenChange={(o) => !o && setNewCodes(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[18px]">Novos códigos de recuperação</DialogTitle>
            <DialogDescription className="text-[15px]">Guarde-os num sítio seguro. Cada um só serve uma vez.</DialogDescription>
          </DialogHeader>
          {newCodes && <RecoveryCodes codes={newCodes.map((c) => ({ code: c, usedAt: null }))} />}
          <DialogFooter>
            <Button onClick={() => setNewCodes(null)}>Já guardei</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Group>
  );
}
