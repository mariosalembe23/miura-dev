"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon, Loading03Icon } from "@hugeicons/core-free-icons";
import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { II_REGIME_LABEL, IVA_REGIME_LABEL } from "@/features/empresas/data";
import { useEmpresa } from "@/features/empresas/empresa-context";
import { empresaSchema } from "@/features/empresas/schema";
import { suggestSubscription } from "@/features/pagamento/plans";
import { formatDateLong } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AUTH_FIELD, AUTH_TITLE, AuthShell, LAST_PITCH } from "./auth-shell";
import { OptionCard } from "./option-card";
import { PasswordInput } from "./password-input";
import { accountSchema, companySchema, fieldErrors, fiscalSchema, workSchema, type WorkMode } from "./schema";
import { useSession } from "./session";

const EMPTY = {
  account: { name: "", email: "", password: "" },
  work: { mode: "", office: "", companies: "" },
  company: { name: "", nif: "", startDate: "", activity: "", purpose: "" },
  fiscal: { ivaRegime: "", iiRegime: "", address: "" },
};

type Data = typeof EMPTY;
type Section = keyof Data;

type Step = {
  key: Section | "review";
  /** Título do formulário; recebe o primeiro nome, já conhecido depois do passo da conta. */
  title: (name: string) => string;
  /** Título quando se volta atrás a partir da confirmação. */
  editTitle: string;
  text: string;
  /** Mensagem do lado direito, que acompanha o avanço do registo. */
  pitch: { title: string; text: string };
};

const STEPS: Step[] = [
  {
    key: "account",
    title: () => "Crie a sua conta",
    editTitle: "Altere a sua conta",
    text: "Com ela acede a todas as empresas que acompanha.",
    pitch: { title: "Das facturas ao Primavera, sem digitar", text: "O MIURA lê, valida e classifica. Você revê, corrige e aprova." },
  },
  {
    key: "work",
    title: (name) => `Olá, ${name}. Como trabalha?`,
    editTitle: "Altere a forma de trabalho",
    text: "Serve para preparar o MIURA à sua medida.",
    pitch: { title: "Preparado à medida do seu trabalho", text: "Acompanhe uma ou várias empresas na mesma conta." },
  },
  {
    key: "company",
    title: () => "Agora, a primeira empresa",
    editTitle: "Altere a empresa",
    text: "Copie os dados da certidão comercial e do NIF.",
    pitch: { title: "Cada empresa com o seu plano de contas", text: "Parte do PGC e ajusta-se ao que usa no Primavera." },
  },
  {
    key: "fiscal",
    title: () => "Só falta o enquadramento fiscal",
    editTitle: "Altere o enquadramento fiscal",
    text: "As regras do IVA e do Imposto Industrial dependem destes dados.",
    pitch: { title: "Cada factura validada com as regras certas", text: "Vê sempre a regra aplicada e o motivo." },
  },
  {
    key: "review",
    title: (name) => `Está quase, ${name}. Confirme os dados`,
    editTitle: "Confirme os dados",
    text: "Pode alterar tudo mais tarde.",
    pitch: LAST_PITCH,
  },
];

const REVIEW = STEPS.length - 1;
const COMPANY = 2;

const SCHEMAS = { account: accountSchema, work: workSchema, company: companySchema, fiscal: fiscalSchema };

const WORK: Record<WorkMode, { label: string; text: string }> = {
  independente: { label: "Por conta própria", text: "Acompanho os meus clientes sozinho(a)." },
  gabinete: { label: "Num gabinete de contabilidade", text: "Somos vários a acompanhar clientes." },
  empresa: { label: "Dentro de uma empresa", text: "Trato da contabilidade da empresa onde trabalho." },
};

const COMPANIES: Record<string, string> = { "1": "Uma empresa", "2-10": "De 2 a 10 empresas", "10+": "Mais de 10 empresas" };

/**
 * DEMONSTRAÇÃO: cria a conta só em memória e nunca guarda a palavra-passe.
 * TODO(Supabase): Server Action com signUp (confirmação por email), perfil em `contabilistas`,
 * empresa, plano de contas padrão e `membros_empresa`, validando de novo com os mesmos schemas.
 */
export function Onboarding() {
  const router = useRouter();
  const { signUp } = useSession();
  const { add, select } = useEmpresa();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Data>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const moved = useRef(false);

  const current = STEPS[step];
  const { account, work, company, fiscal } = data;
  const firstName = account.name.trim().split(/\s+/)[0];

  // Ao mudar de passo, o foco vai para o título (leitores de ecrã e teclado).
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    // Em ecrãs largos desliza o cartão do formulário; nos pequenos, a página.
    heading.current?.closest("main")?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [step]);

  function set<S extends Section>(section: S, key: keyof Data[S] & string, value: string) {
    setData((d) => ({ ...d, [section]: { ...d[section], [key]: value } }));
    setErrors((e) => {
      const next = { ...e };
      delete next[key];
      return next;
    });
  }

  function go(to: number) {
    moved.current = true;
    setErrors({});
    setStep(to);
  }

  function next() {
    if (current.key === "review") return void finish();
    const found = fieldErrors(SCHEMAS[current.key], data[current.key]);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    // Ao corrigir a partir da confirmação, volta logo para lá; a empresa inclui sempre o passo fiscal.
    const back = editing && current.key !== "company";
    if (back) setEditing(false);
    go(back ? REVIEW : step + 1);
  }

  function previous() {
    if (editing) {
      setEditing(false);
      return go(REVIEW);
    }
    go(step - 1);
  }

  function edit(to: number) {
    setEditing(true);
    go(to);
  }

  async function finish() {
    const parsed = empresaSchema.safeParse({ ...company, ...fiscal });
    if (!parsed.success) return edit(COMPANY);
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    signUp({
      name: account.name.trim(),
      email: account.email.trim(),
      role: "Contabilista",
      office: work.mode === "gabinete" ? work.office.trim() : null,
      subscription: suggestSubscription(new URLSearchParams(window.location.search), work.companies),
    });
    select(add(parsed.data).id);
    // `replace`: voltar atrás não deve criar a conta outra vez.
    router.replace("/pagamento");
  }

  const err = (k: string) => errors[k] && <FieldError className="text-[13px]">{errors[k]}</FieldError>;
  const invalid = (k: string) => (errors[k] ? true : undefined);

  return (
    <AuthShell
      pitch={current.pitch}
      aside={
        <>
          <span className="hidden sm:inline">Já tem conta?</span>
          <Link href="/entrar" className="font-medium text-brand-700 hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <form
        ref={form}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) next();
        }}
      >
        <div key={current.key} className="intro">
          <h1 ref={heading} tabIndex={-1} className={AUTH_TITLE}>
            {editing ? current.editTitle : current.title(firstName)}
          </h1>
          <p className="mt-2.5 text-[16px] text-pretty text-neutral-500">{current.text}</p>

          <div className="mt-8 space-y-5">
            {current.key === "account" && (
              <>
                <Field data-invalid={invalid("name")}>
                  <FieldLabel htmlFor="o-name">Nome completo</FieldLabel>
                  <Input id="o-name" value={account.name} onChange={(e) => set("account", "name", e.target.value)} autoComplete="name" placeholder="Ana Paulo" className={AUTH_FIELD} aria-invalid={invalid("name")} />
                  {err("name")}
                </Field>
                <Field data-invalid={invalid("email")}>
                  <FieldLabel htmlFor="o-email">Email</FieldLabel>
                  <Input id="o-email" type="email" value={account.email} onChange={(e) => set("account", "email", e.target.value)} autoComplete="email" placeholder="nome@gabinete.ao" className={AUTH_FIELD} aria-invalid={invalid("email")} />
                  {err("email")}
                </Field>
                <Field data-invalid={invalid("password")}>
                  <FieldLabel htmlFor="o-pw">Palavra-passe</FieldLabel>
                  <PasswordInput id="o-pw" strength value={account.password} onChange={(e) => set("account", "password", e.target.value)} autoComplete="new-password" placeholder="Crie uma palavra-passe" aria-invalid={invalid("password")}>
                    {err("password")}
                  </PasswordInput>
                </Field>
              </>
            )}

            {current.key === "work" && (
              <>
                <Field data-invalid={invalid("mode")}>
                  <RadioGroup value={work.mode} onValueChange={(v) => set("work", "mode", v)} aria-label="Como trabalha">
                    {(Object.keys(WORK) as WorkMode[]).map((k) => (
                      <OptionCard key={k} id={`o-mode-${k}`} value={k} checked={work.mode === k} invalid={!!errors.mode} {...WORK[k]} />
                    ))}
                  </RadioGroup>
                  {err("mode")}
                </Field>
                {work.mode === "gabinete" && (
                  <Field data-invalid={invalid("office")} className="intro">
                    <FieldLabel htmlFor="o-office">Nome do gabinete</FieldLabel>
                    <Input id="o-office" value={work.office} onChange={(e) => set("work", "office", e.target.value)} autoComplete="organization" placeholder="Paulo & Associados" className={AUTH_FIELD} aria-invalid={invalid("office")} />
                    {err("office")}
                  </Field>
                )}
                <Field data-invalid={invalid("companies")}>
                  <FieldLabel htmlFor="o-companies">Quantas empresas acompanha?</FieldLabel>
                  <Select value={work.companies} onValueChange={(v) => set("work", "companies", v)}>
                    <SelectTrigger id="o-companies" aria-invalid={invalid("companies")} className={cn(AUTH_FIELD, "w-full data-[size=default]:h-14")}>
                      <SelectValue placeholder="Escolha uma opção" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {Object.entries(COMPANIES).map(([k, label]) => (
                        <SelectItem key={k} value={k}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {err("companies")}
                </Field>
              </>
            )}

            {current.key === "company" && (
              <>
                <Field data-invalid={invalid("name")}>
                  <FieldLabel htmlFor="o-firm">Firma / denominação social</FieldLabel>
                  <Input id="o-firm" value={company.name} onChange={(e) => set("company", "name", e.target.value)} placeholder="Kianda Comércio, Lda" className={AUTH_FIELD} aria-invalid={invalid("name")} />
                  {err("name")}
                </Field>
                <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                  <Field data-invalid={invalid("nif")}>
                    <FieldLabel htmlFor="o-nif">NIF</FieldLabel>
                    <Input id="o-nif" value={company.nif} onChange={(e) => set("company", "nif", e.target.value)} placeholder="5417038291" className={AUTH_FIELD} aria-invalid={invalid("nif")} />
                    {err("nif")}
                  </Field>
                  <Field data-invalid={invalid("startDate")}>
                    <FieldLabel htmlFor="o-start">Início de actividade</FieldLabel>
                    <DatePicker id="o-start" value={company.startDate} onChange={(d) => set("company", "startDate", d)} invalid={!!errors.startDate} className={AUTH_FIELD} />
                    {err("startDate")}
                  </Field>
                </div>
                <Field data-invalid={invalid("activity")}>
                  <FieldLabel htmlFor="o-act">Ramo de actividade</FieldLabel>
                  <Input id="o-act" value={company.activity} onChange={(e) => set("company", "activity", e.target.value)} placeholder="Comércio de produtos alimentares" className={AUTH_FIELD} aria-invalid={invalid("activity")} />
                  {err("activity")}
                </Field>
                <Field data-invalid={invalid("purpose")}>
                  <FieldLabel htmlFor="o-purpose">Objecto social</FieldLabel>
                  <Textarea id="o-purpose" rows={3} placeholder="Comércio a grosso e a retalho de produtos alimentares e bebidas" className="px-4 py-3.5 text-[16px]" value={company.purpose} onChange={(e) => set("company", "purpose", e.target.value)} aria-invalid={invalid("purpose")} />
                  {err("purpose") || <FieldDescription>Ajuda a distinguir mercadorias de outros gastos.</FieldDescription>}
                </Field>
              </>
            )}

            {current.key === "fiscal" && (
              <>
                <Field data-invalid={invalid("ivaRegime")}>
                  <FieldLabel htmlFor="o-iva">Regime do IVA</FieldLabel>
                  <Select value={fiscal.ivaRegime} onValueChange={(v) => set("fiscal", "ivaRegime", v)}>
                    <SelectTrigger id="o-iva" aria-invalid={invalid("ivaRegime")} className={cn(AUTH_FIELD, "w-full data-[size=default]:h-14")}>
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
                  <FieldLabel htmlFor="o-ii">Regime do Imposto Industrial</FieldLabel>
                  <Select value={fiscal.iiRegime} onValueChange={(v) => set("fiscal", "iiRegime", v)}>
                    <SelectTrigger id="o-ii" aria-invalid={invalid("iiRegime")} className={cn(AUTH_FIELD, "w-full data-[size=default]:h-14")}>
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
                  <FieldLabel htmlFor="o-addr">Endereço da empresa</FieldLabel>
                  <Input id="o-addr" value={fiscal.address} onChange={(e) => set("fiscal", "address", e.target.value)} placeholder="Rua, n.º, bairro, município, província" className={AUTH_FIELD} aria-invalid={invalid("address")} />
                  {err("address")}
                </Field>
                <p className="text-[14px] leading-relaxed text-neutral-500">O plano de contas e os diários começam com a configuração padrão do PGC. Pode ajustá-los depois ao Primavera.</p>
              </>
            )}

            {current.key === "review" && (
              <div className="divide-y divide-neutral-200 rounded-[14px] border border-neutral-200">
                <Summary title="Conta" onEdit={() => edit(0)} rows={[["Nome", account.name], ["Email", account.email]]} />
                <Summary
                  title="Trabalho"
                  onEdit={() => edit(1)}
                  rows={[
                    ["Forma", WORK[work.mode as WorkMode]?.label],
                    ...(work.mode === "gabinete" ? [["Gabinete", work.office] as [string, string]] : []),
                    ["Acompanha", COMPANIES[work.companies]],
                  ]}
                />
                <Summary
                  title="Empresa"
                  onEdit={() => edit(COMPANY)}
                  rows={[
                    ["Firma", company.name],
                    ["NIF", company.nif],
                    ["Início", company.startDate ? formatDateLong(company.startDate) : ""],
                    ["Ramo", company.activity],
                    ["IVA", IVA_REGIME_LABEL[fiscal.ivaRegime as keyof typeof IVA_REGIME_LABEL]],
                    ["Imp. Industrial", II_REGIME_LABEL[fiscal.iiRegime as keyof typeof II_REGIME_LABEL]],
                    ["Endereço", fiscal.address],
                  ]}
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-9 flex items-center gap-2.5">
          {step > 0 && (
            <Button type="button" variant="outline" size="lg" className="h-14 text-[16px]" disabled={busy} onClick={previous}>
              <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
              Voltar
            </Button>
          )}
          <Button type="submit" size="lg" disabled={busy} className="h-14 flex-1 text-[16px]">
            {busy && <HugeiconsIcon icon={Loading03Icon} size={18} className="animate-spin" />}
            {step === REVIEW ? (busy ? "A criar conta…" : "Criar conta") : "Continuar"}
            {step !== REVIEW && <HugeiconsIcon icon={ArrowRight01Icon} size={18} />}
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}

function Summary({ title, rows, onEdit }: { title: string; rows: [string, string | undefined][]; onEdit: () => void }) {
  return (
    <section className="px-4 py-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        <button type="button" onClick={onEdit} aria-label={`Alterar: ${title}`} className="cursor-pointer text-[14px] font-medium text-brand-700 hover:underline">
          Alterar
        </button>
      </div>
      <dl className="mt-2 space-y-1.5 text-[14px]">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[110px_1fr] gap-3">
            <dt className="text-neutral-500">{k}</dt>
            <dd className="min-w-0 break-words">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
