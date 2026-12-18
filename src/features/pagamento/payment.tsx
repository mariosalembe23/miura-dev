"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Copy01Icon, Loading03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup } from "@/components/ui/radio-group";
import { AUTH_TITLE, AuthShell, LAST_PITCH } from "@/features/auth/auth-shell";
import { OptionCard } from "@/features/auth/option-card";
import { useSession } from "@/features/auth/session";
import { useEmpresa } from "@/features/empresas/empresa-context";
import { formatAmount, formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BillingToggle } from "./billing-toggle";
import { annualSaving, getPlan, PER, planPrice, PLANS, type Billing, type Plan, type PlanId } from "./plans";
import { checkReference, createReference, requestProposal, type PaymentReference } from "./provider";
import { ExpressWait } from "./express-wait";
import { PhoneInput } from "./phone-input";
import { maskPhone, phoneSchema } from "./schema";

type Method = "express" | "referencia";
type Stage = { name: "choose" } | { name: "express"; phone: string } | ({ name: "reference" } & PaymentReference) | { name: "proposal" };

const METHODS: Record<Method, { label: string; text: string }> = {
  express: { label: "Multicaixa Express", text: "Aceite o pedido na aplicação, no telemóvel." },
  referencia: { label: "Pagamento por referência", text: "Pague num ATM ou na aplicação do seu banco." },
};

/** Último passo do registo: escolher o plano e pagar. */
export function Payment() {
  const router = useRouter();
  const { user, subscribe } = useSession();
  const { current } = useEmpresa();
  const [planId, setPlanId] = useState<PlanId>(user.subscription.plan);
  const [billing, setBilling] = useState<Billing>(user.subscription.billing);
  const [method, setMethod] = useState<Method>("express");
  const [phone, setPhone] = useState("");
  const [needs, setNeeds] = useState("");
  const [errors, setErrors] = useState<{ phone?: string; needs?: string }>({});
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState<Stage>({ name: "choose" });
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const plan = getPlan(planId);
  const price = planPrice(plan, billing);
  const custom = price === null;
  const total = formatKz(price ?? 0);

  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest("main")?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [stage.name]);

  function go(to: Stage) {
    moved.current = true;
    setStage(to);
  }

  async function submit() {
    const parsed = phoneSchema.safeParse(phone);
    if (custom || method === "express") {
      const found = {
        ...(custom && needs.trim().length < 10 && { needs: "Diga em poucas palavras do que precisa." }),
        ...(!parsed.success && { phone: parsed.error.issues[0].message }),
      };
      setErrors(found);
      if (Object.keys(found).length > 0) {
        document.getElementById("needs" in found ? "p-needs" : "p-phone")?.focus();
        return;
      }
    }
    if (custom) {
      setBusy(true);
      await requestProposal();
      setBusy(false);
      return go({ name: "proposal" });
    }
    if (method === "express" && parsed.success) return go({ name: "express", phone: parsed.data });
    setBusy(true);
    const reference = await createReference();
    setBusy(false);
    go({ name: "reference", ...reference });
  }

  function confirmed() {
    const parsedPhone = phoneSchema.safeParse(phone);
    subscribe({ plan: planId, billing }, method === "express" && parsedPhone.success ? { kind: "express", phone: parsedPhone.data } : { kind: "referencia" });
    toast.success("Pagamento confirmado", { description: `Plano ${plan.name} activo. Carregue os primeiros documentos de ${current.name}.` });
    router.replace("/documentos/carregar");
  }

  async function verify() {
    setBusy(true);
    const paid = await checkReference();
    if (paid) return confirmed();
    setBusy(false);
    toast.info("Ainda não recebemos o pagamento", { description: "Tente de novo dentro de alguns minutos." });
  }

  return (
    <AuthShell centered pitch={LAST_PITCH} aside={<span className="max-w-[220px] truncate">{user.email}</span>}>
      <div key={stage.name} className={cn("intro", stage.name !== "choose" && "mx-auto max-w-[460px]")}>
        {stage.name === "choose" && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!busy) void submit();
            }}
          >
            <h1 ref={heading} tabIndex={-1} className={AUTH_TITLE}>
              Conta criada, {user.name.split(" ")[0]}. Escolha o plano
            </h1>
            <p className="mt-2.5 text-[16px] text-pretty text-neutral-500">Pode mudar de plano quando precisar.</p>

            <BillingToggle value={billing} onChange={setBilling} className="mt-8" />

            <RadioGroup
              value={planId}
              onValueChange={(v) => {
                setPlanId(v as PlanId);
                setErrors({});
              }}
              aria-label="Plano"
              className="mt-3"
            >
              {PLANS.map((p) => (
                <OptionCard key={p.id} id={`p-plan-${p.id}`} value={p.id} checked={planId === p.id} label={p.name} text={p.summary} end={<Price plan={p} billing={billing} />} />
              ))}
            </RadioGroup>

            {custom ? (
              <Field data-invalid={errors.needs ? true : undefined} className="intro mt-7">
                <FieldLabel htmlFor="p-needs">Do que precisa?</FieldLabel>
                <Textarea
                  id="p-needs"
                  rows={3}
                  value={needs}
                  onChange={(e) => {
                    setNeeds(e.target.value);
                    setErrors((x) => ({ ...x, needs: undefined }));
                  }}
                  placeholder="Quantas empresas acompanha e quantos documentos trata por mês"
                  aria-invalid={errors.needs ? true : undefined}
                  className="px-4 py-3.5 text-[16px]"
                />
                {errors.needs && <FieldError className="text-[13px]">{errors.needs}</FieldError>}
              </Field>
            ) : (
              <>
                <h2 id="p-method" className="mt-7 mb-3 text-[15px] font-medium">
                  Como quer pagar?
                </h2>
                <RadioGroup value={method} onValueChange={(v) => setMethod(v as Method)} aria-labelledby="p-method" className="sm:grid-cols-2">
                  {(Object.keys(METHODS) as Method[]).map((m) => (
                    <OptionCard key={m} id={`p-method-${m}`} value={m} checked={method === m} {...METHODS[m]} />
                  ))}
                </RadioGroup>
              </>
            )}

            {(custom || method === "express") && (
              <Field data-invalid={errors.phone ? true : undefined} className="intro mt-5">
                <FieldLabel htmlFor="p-phone">{custom ? "Telemóvel para o contacto" : "Número do Multicaixa Express"}</FieldLabel>
                <PhoneInput
                  id="p-phone"
                  value={phone}
                  onChange={(v) => {
                    setPhone(v);
                    setErrors((x) => ({ ...x, phone: undefined }));
                  }}
                  aria-invalid={errors.phone ? true : undefined}
                />
                {errors.phone && <FieldError className="text-[13px]">{errors.phone}</FieldError>}
              </Field>
            )}

            <Button type="submit" size="lg" disabled={busy} className="mt-8 h-14 w-full text-[16px]">
              {busy && <HugeiconsIcon icon={Loading03Icon} size={18} className="animate-spin" />}
              {custom ? (busy ? "A enviar…" : "Pedir proposta") : method === "express" ? `Pagar ${total}` : busy ? "A gerar referência…" : "Gerar referência"}
            </Button>
          </form>
        )}

        {stage.name === "express" && (
          <ExpressWait
            phone={stage.phone}
            heading={heading}
            onConfirmed={confirmed}
            onBack={() => go({ name: "choose" })}
            details={
              <dl className="mt-8 divide-y divide-neutral-200 rounded-[14px] border border-neutral-200">
                <Row label="Plano" value={`${plan.name}, ${billing}`} />
                <Row label="Número" value={`+244 ${maskPhone(stage.phone)}`} />
                <Row label="Valor" value={total} />
              </dl>
            }
          />
        )}

        {stage.name === "reference" && (
          <>
            <h1 ref={heading} tabIndex={-1} className={AUTH_TITLE}>
              Pague com esta referência
            </h1>
            <p className="mt-2.5 text-[16px] text-pretty text-neutral-500">Num ATM ou na aplicação do seu banco, escolha pagamento por referência e indique estes dados.</p>
            <dl className="mt-8 divide-y divide-neutral-200 rounded-[14px] border border-neutral-200">
              <Row label="Entidade" value={stage.entity} copy={stage.entity} />
              <Row label="Referência" value={stage.reference} copy={stage.reference.replace(/\s/g, "")} />
              <Row label="Valor" value={total} copy={((price ?? 0) / 100).toFixed(2).replace(".", ",")} />
              <Row label="Plano" value={`${plan.name}, ${billing}`} />
            </dl>
            <Button type="button" size="lg" disabled={busy} className="mt-8 h-14 w-full text-[16px]" onClick={() => void verify()}>
              {busy && <HugeiconsIcon icon={Loading03Icon} size={18} className="animate-spin" />}
              {busy ? "A verificar…" : "Já paguei"}
            </Button>
            <Button type="button" variant="outline" size="lg" disabled={busy} className="mt-2.5 h-14 w-full text-[16px]" onClick={() => go({ name: "choose" })}>
              Mudar a forma de pagamento
            </Button>
          </>
        )}

        {stage.name === "proposal" && (
          <>
            <span className="grid size-14 place-items-center rounded-[16px] bg-brand-50 text-brand-600">
              <HugeiconsIcon icon={Tick02Icon} size={28} />
            </span>
            <h1 ref={heading} tabIndex={-1} className={`${AUTH_TITLE} mt-6`}>
              Recebemos o seu pedido
            </h1>
            <p className="mt-2.5 text-[16px] text-pretty text-neutral-500">
              Vamos preparar uma proposta e responder para {user.email}. Se quiser começar já, escolha outro plano.
            </p>
            <Button type="button" size="lg" className="mt-8 h-14 w-full text-[16px]" onClick={() => go({ name: "choose" })}>
              Escolher outro plano
            </Button>
            <Button asChild variant="outline" size="lg" className="mt-2.5 h-14 w-full text-[16px]">
              <Link href="/">Voltar à página inicial</Link>
            </Button>
          </>
        )}
      </div>
    </AuthShell>
  );
}

function Price({ plan, billing }: { plan: Plan; billing: Billing }) {
  const price = planPrice(plan, billing);
  if (price === null) return <span className="shrink-0 text-[15px] font-medium text-night">Sob consulta</span>;
  return (
    <span key={billing} className="intro shrink-0 text-right">
      <span className="block text-[16px] font-semibold text-night tabular-nums">
        {formatAmount(price)} <span className="text-[13px] font-normal text-neutral-500">{PER[billing]}</span>
      </span>
      {billing === "anual" && <span className="block text-[13px] text-neutral-500">Poupa {formatAmount(annualSaving(plan))} Kz</span>}
    </span>
  );
}

function Row({ label, value, copy }: { label: string; value: string; copy?: string }) {
  async function copyValue() {
    try {
      await navigator.clipboard.writeText(copy ?? value);
      toast.success(`${label} copiada`.replace("Valor copiada", "Valor copiado"));
    } catch {
      toast.error("Não foi possível copiar");
    }
  }
  return (
    <div className="flex min-h-14 items-center gap-3 px-4 py-2">
      <dt className="w-24 shrink-0 text-[15px] text-neutral-500">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-center justify-between gap-2 text-[16px] font-medium tabular-nums">
        {value}
        {copy && (
          <button
            type="button"
            onClick={() => void copyValue()}
            aria-label={`Copiar ${label.toLowerCase()}`}
            className="grid size-9 cursor-pointer place-items-center rounded-[10px] text-neutral-500 hover:bg-neutral-100 hover:text-night"
          >
            <HugeiconsIcon icon={Copy01Icon} size={18} />
          </button>
        )}
      </dd>
    </div>
  );
}
