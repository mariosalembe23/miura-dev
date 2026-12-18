"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, FileAttachmentIcon, Loading03Icon } from "@hugeicons/core-free-icons";
import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CodeInput } from "@/features/conta/two-factor";
import { useStore } from "@/features/dados/store";
import { II_REGIME_LABEL, IVA_REGIME_LABEL } from "@/features/empresas/data";
import { useEmpresa } from "@/features/empresas/empresa-context";
import { empresaSchema } from "@/features/empresas/schema";
import { NifFirmFields, nifError, useNifLookup } from "@/features/empresas/nif-lookup";
import { BALANCETE_EXTENSIONS, extensionOf } from "@/features/lotes/folder";
import { formatDate, formatDateLong, previousDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AUTH_FIELD, AUTH_TITLE, AuthShell } from "./auth-shell";
import { companySchema, fieldErrors, fiscalSchema } from "./schema";
import { useSession, type Setup } from "./session";

type Key = "email" | "company" | "fiscal" | "balancete";

const STEPS: Record<Key, { title: string; text: string }> = {
  email: {
    title: "Confirme o seu email",
    text: "Enviámos um código de 6 dígitos para o seu email.",
  },
  company: {
    title: "Registe a primeira empresa",
    text: "Comece pelo NIF: o nome da empresa vem daí. O resto está na certidão comercial.",
  },
  fiscal: {
    title: "O enquadramento fiscal",
    text: "As regras do IVA e do Imposto Industrial dependem destes dados.",
  },
  balancete: {
    title: "Por fim, o balancete inicial",
    text: "O balancete do dia anterior ao período a processar. Depois de lido e confirmado, dá os saldos iniciais.",
  },
};

/** Só se vê enquanto o lado direito sai de cena. */
const PITCH = { title: "Falta pouco para começar", text: "Só os dados que ainda faltam na sua conta." };

const FORMATS = BALANCETE_EXTENSIONS.join(", ").toUpperCase();

function stepsFor(setup: Setup): Key[] {
  return [
    ...(!setup.emailVerified ? (["email"] as const) : []),
    ...(setup.needsEmpresa ? (["company", "fiscal"] as const) : []),
    ...(setup.balancete === "pendente" ? (["balancete"] as const) : []),
  ];
}

/**
 * Configuração inicial depois de entrar: só os passos que faltam, por ordem.
 * Cada passo fica guardado ao avançar; quem sair a meio continua daí na próxima entrada.
 */
export function FirstSetup({ setup }: { setup: Setup }) {
  const router = useRouter();
  const { user, completeSetup, signOut } = useSession();
  const { current, empresas, add, select } = useEmpresa();
  const { saveBalancete } = useStore();
  // A lista fixa-se ao abrir, para a numeração não mudar enquanto se avança.
  const [steps] = useState(() => stepsFor(setup));
  const [index, setIndex] = useState(0);
  const key = steps[index];
  const step = STEPS[key];

  const [sentCode, setSentCode] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [company, setCompany] = useState({ name: "", nif: "", startDate: "", activity: "", purpose: "" });
  const lookup = useNifLookup(company.nif, empresas.map((e) => e.nif));
  const [fiscal, setFiscal] = useState({ ivaRegime: "", iiRegime: "", address: "" });
  const [bal, setBal] = useState({ start: "", fileName: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const referenceDate = bal.start ? previousDay(bal.start) : null;

  useEffect(() => {
    if (index > 0) heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index]);

  /**
   * DEMONSTRAÇÃO: o código aparece num aviso em vez de chegar por email.
   * TODO(Supabase): auth.resend({ type: "signup", email }) e auth.verifyOtp({ email, token, type: "signup" }).
   */
  function sendCode() {
    const next = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");
    setSentCode(next);
    setCode("");
    toast.info(`Código enviado para ${user.email}`, { description: `Demonstração: o código é ${next}.`, duration: 15000 });
  }

  function clearError(k: string) {
    setErrors((e) => {
      const rest = { ...e };
      delete rest[k];
      return rest;
    });
  }

  function fail(found: Record<string, string>) {
    setErrors(found);
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }

  function advance() {
    setErrors({});
    if (index < steps.length - 1) return setIndex(index + 1);
    toast.success("Tudo pronto", { description: "Pode começar a carregar os documentos do período." });
    router.push("/painel");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (key === "email") {
      if (!sentCode) return sendCode();
      if (code !== sentCode) return fail({ code: code.length < 6 ? "Escreva os 6 dígitos do código." : "Código incorrecto. Veja o email ou peça outro código." });
      completeSetup({ emailVerified: true });
      toast.success("Email confirmado");
      return advance();
    }
    if (key === "company") {
      const found = fieldErrors(companySchema, { ...company, name: lookup.name });
      const nifIssue = nifError(lookup);
      if (nifIssue) found.nif = nifIssue;
      delete found.name;
      if (Object.keys(found).length) return fail(found);
      setCompany((c) => ({ ...c, name: lookup.name }));
      return advance();
    }
    if (key === "fiscal") {
      const found = fieldErrors(fiscalSchema, fiscal);
      if (Object.keys(found).length) return fail(found);
      const parsed = empresaSchema.safeParse({ ...company, name: lookup.name || company.name, ...fiscal });
      if (!parsed.success) return setIndex(steps.indexOf("company"));
      // TODO(Supabase): Server Action que cria a empresa, o plano PGC padrão e `membros_empresa`.
      const created = add(parsed.data);
      select(created.id);
      completeSetup({ needsEmpresa: false });
      toast.success("Empresa registada", { description: created.name });
      return advance();
    }
    // balancete
    const found: Record<string, string> = {};
    if (!referenceDate) found.start = "Indique o início do período.";
    if (!bal.fileName) found.file = "Escolha o ficheiro do balancete.";
    if (Object.keys(found).length) return fail(found);
    setBusy(true);
    window.setTimeout(() => {
      saveBalancete(current.id, referenceDate!, bal.fileName);
      completeSetup({ balancete: "feito" });
      setBusy(false);
      advance();
    }, 500);
  }

  function skipBalancete() {
    completeSetup({ balancete: "sem_balancete" });
    advance();
  }

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const ok = (BALANCETE_EXTENSIONS as readonly string[]).includes(extensionOf(file.name));
    setBal((b) => ({ ...b, fileName: ok ? file.name : "" }));
    if (ok) clearError("file");
    else setErrors((x) => ({ ...x, file: `Formato não suportado. Use ${FORMATS}.` }));
  }

  const err = (k: string) => errors[k] && <FieldError className="text-[13px]">{errors[k]}</FieldError>;
  const invalid = (k: string) => (errors[k] ? true : undefined);
  const setC = (k: keyof typeof company) => (v: string) => (setCompany((c) => ({ ...c, [k]: v })), clearError(k));
  const setF = (k: keyof typeof fiscal) => (v: string) => (setFiscal((f) => ({ ...f, [k]: v })), clearError(k));

  return (
    <AuthShell
      centered
      pitch={PITCH}
      aside={
        <button
          type="button"
          onClick={() => {
            signOut();
            router.push("/entrar");
          }}
          className="cursor-pointer font-medium text-brand-700 hover:underline"
        >
          Terminar sessão
        </button>
      }
    >
      <form ref={form} noValidate onSubmit={submit} className="mx-auto max-w-[520px]">
        <p className="mb-2 text-[14px] font-medium text-neutral-500 tabular-nums">
          Configuração inicial
        </p>

        <div key={key} className="intro">
          <h1 ref={heading} tabIndex={-1} className={AUTH_TITLE}>
            {step.title}
          </h1>
          <p className="mt-2.5 text-[16px] text-pretty text-neutral-500">
            {key === "email" && !sentCode ? `Antes de começar, confirme que ${user.email} é seu.` : step.text}
          </p>

          <div className="mt-8 space-y-5">
            {key === "email" &&
              (sentCode ? (
                <>
                  <p className="-mt-3 text-[16px]">
                    Para <span className="font-medium">{user.email}</span>
                  </p>
                  <Field data-invalid={invalid("code")}>
                    <FieldLabel htmlFor="s-code">Código de confirmação</FieldLabel>
                    <CodeInput id="s-code" value={code} invalid={!!errors.code} onChange={(v) => (setCode(v), clearError("code"))} />
                    {err("code") || <FieldDescription>Não chegou? Veja a pasta de spam ou peça outro código.</FieldDescription>}
                  </Field>
                  <button type="button" onClick={sendCode} className="cursor-pointer text-[15px] font-medium text-brand-700 hover:underline">
                    Enviar outro código
                  </button>
                </>
              ) : (
                <p className="rounded-[14px] border border-neutral-200 p-4 text-[15px] text-neutral-600">
                  Vamos enviar um código de 6 dígitos para <span className="font-medium text-night">{user.email}</span>.
                </p>
              ))}

            {key === "company" && (
              <>
                <NifFirmFields idPrefix="s" nif={company.nif} onNifChange={setC("nif")} lookup={lookup} error={errors.nif} inputClassName={AUTH_FIELD} />
                <Field data-invalid={invalid("startDate")}>
                  <FieldLabel htmlFor="s-start">Início de actividade</FieldLabel>
                  <DatePicker id="s-start" value={company.startDate} onChange={setC("startDate")} invalid={!!errors.startDate} className={AUTH_FIELD} />
                  {err("startDate")}
                </Field>
                <Field data-invalid={invalid("activity")}>
                  <FieldLabel htmlFor="s-act">Ramo de actividade</FieldLabel>
                  <Input id="s-act" value={company.activity} onChange={(e) => setC("activity")(e.target.value)} placeholder="Comércio de produtos alimentares" className={AUTH_FIELD} aria-invalid={invalid("activity")} />
                  {err("activity")}
                </Field>
                <Field data-invalid={invalid("purpose")}>
                  <FieldLabel htmlFor="s-purpose">Objecto social</FieldLabel>
                  <Textarea id="s-purpose" rows={3} placeholder="Comércio a grosso e a retalho de produtos alimentares e bebidas" className="px-4 py-3.5 text-[16px]" value={company.purpose} onChange={(e) => setC("purpose")(e.target.value)} aria-invalid={invalid("purpose")} />
                  {err("purpose") || <FieldDescription>Ajuda a distinguir mercadorias de outros gastos.</FieldDescription>}
                </Field>
              </>
            )}

            {key === "fiscal" && (
              <>
                <Field data-invalid={invalid("ivaRegime")}>
                  <FieldLabel htmlFor="s-iva">Regime do IVA</FieldLabel>
                  <Select value={fiscal.ivaRegime} onValueChange={setF("ivaRegime")}>
                    <SelectTrigger id="s-iva" aria-invalid={invalid("ivaRegime")} className={cn(AUTH_FIELD, "w-full data-[size=default]:h-14")}>
                      <SelectValue placeholder="Escolha uma opção" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {Object.entries(IVA_REGIME_LABEL).map(([k, label]) => (
                        <SelectItem key={k} value={k}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {err("ivaRegime")}
                </Field>
                <Field data-invalid={invalid("iiRegime")}>
                  <FieldLabel htmlFor="s-ii">Regime do Imposto Industrial</FieldLabel>
                  <Select value={fiscal.iiRegime} onValueChange={setF("iiRegime")}>
                    <SelectTrigger id="s-ii" aria-invalid={invalid("iiRegime")} className={cn(AUTH_FIELD, "w-full data-[size=default]:h-14")}>
                      <SelectValue placeholder="Escolha uma opção" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {Object.entries(II_REGIME_LABEL).map(([k, label]) => (
                        <SelectItem key={k} value={k}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {err("iiRegime")}
                </Field>
                <Field data-invalid={invalid("address")}>
                  <FieldLabel htmlFor="s-addr">Endereço da empresa</FieldLabel>
                  <Input id="s-addr" value={fiscal.address} onChange={(e) => setF("address")(e.target.value)} placeholder="Rua, n.º, bairro, município, província" className={AUTH_FIELD} aria-invalid={invalid("address")} />
                  {err("address")}
                </Field>
                <p className="text-[14px] leading-relaxed text-neutral-500">O plano de contas e os diários começam com a configuração padrão do PGC. Pode ajustá-los depois ao Primavera.</p>
              </>
            )}

            {key === "balancete" && (
              <>
                <p className="-mt-3 text-[16px]">
                  Empresa: <span className="font-medium">{current.name}</span>
                </p>
                <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                  <Field data-invalid={invalid("start")}>
                    <FieldLabel htmlFor="s-bstart">Início do período</FieldLabel>
                    <DatePicker id="s-bstart" value={bal.start} onChange={(d) => (setBal((b) => ({ ...b, start: d })), clearError("start"))} invalid={!!errors.start} className={AUTH_FIELD} />
                    {err("start")}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="s-bref">Data do balancete</FieldLabel>
                    <Input id="s-bref" readOnly tabIndex={-1} value={referenceDate ? formatDate(referenceDate) : ""} placeholder="Dia anterior" className={AUTH_FIELD} />
                  </Field>
                </div>
                <Field data-invalid={invalid("file")}>
                  <FieldLabel htmlFor="s-bfile">Ficheiro do balancete</FieldLabel>
                  <input ref={fileRef} type="file" tabIndex={-1} aria-hidden="true" className="sr-only" accept={BALANCETE_EXTENSIONS.map((x) => `.${x}`).join(",")} onChange={pickFile} />
                  <InputGroup className="h-14 cursor-pointer" onClick={() => fileRef.current?.click()}>
                    <InputGroupInput
                      id="s-bfile"
                      readOnly
                      value={bal.fileName}
                      placeholder={`Escolher ficheiro (${FORMATS})`}
                      aria-invalid={invalid("file")}
                      className="cursor-pointer px-4 text-[16px]"
                      onKeyDown={(e) => {
                        if (e.key !== "Enter" && e.key !== " ") return;
                        e.preventDefault();
                        fileRef.current?.click();
                      }}
                    />
                    <InputGroupAddon align="inline-end">
                      <HugeiconsIcon icon={FileAttachmentIcon} size={18} />
                    </InputGroupAddon>
                  </InputGroup>
                  {err("file") || (
                    <FieldDescription>
                      {referenceDate ? `Saldos a ${formatDateLong(referenceDate)}. ` : ""}O MIURA confere se o total devedor é igual ao credor e se as contas existem no plano.
                    </FieldDescription>
                  )}
                </Field>
                <button type="button" onClick={skipBalancete} className="cursor-pointer text-left text-[15px] text-brand-700 hover:underline">
                  A empresa começou agora e ainda não tem balancete
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-9 flex items-center gap-2.5">
          {index > 0 && steps[index - 1] === "company" && (
            <Button type="button" variant="outline" size="lg" className="h-14 text-[16px]" onClick={() => (setErrors({}), setIndex(index - 1))}>
              Voltar
            </Button>
          )}
          <Button type="submit" size="lg" disabled={busy} className="h-14 flex-1 text-[16px]">
            {busy && <HugeiconsIcon icon={Loading03Icon} size={18} className="animate-spin" />}
            {key === "email" && !sentCode ? "Enviar código" : key === "fiscal" ? "Registar empresa" : index === steps.length - 1 ? "Concluir" : "Continuar"}
            {!busy && <HugeiconsIcon icon={ArrowRight01Icon} size={18} />}
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}
