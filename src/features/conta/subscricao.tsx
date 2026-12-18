"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CreditCardIcon, Invoice01Icon, Building03Icon, File02Icon, Calendar03Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { Group, StatCard, StatusPill, td, th, tr, kzValue } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { RadioGroup } from "@/components/ui/radio-group";
import { OptionCard } from "@/features/auth/option-card";
import { useSession } from "@/features/auth/session";
import { useStore } from "@/features/dados/store";
import { useEmpresa } from "@/features/empresas/empresa-context";
import { BillingToggle } from "@/features/pagamento/billing-toggle";
import { METHOD_LABEL, PAYMENT_STATUS, type PaymentMethod, type PaymentRecord } from "@/features/pagamento/billing";
import { annualSaving, getPlan, PER, planPrice, PLANS, type Billing, type PlanId } from "@/features/pagamento/plans";
import { PhoneInput } from "@/features/pagamento/phone-input";
import { maskPhone, phoneSchema } from "@/features/pagamento/schema";
import { formatDate, formatDateLong, formatKz } from "@/lib/format";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";

const BILLING_LABEL: Record<Billing, string> = { mensal: "Mensal", anual: "Anual" };
const maskedPhone = (p: string) => (p ? `+244 ${p.slice(0, 3)} ••• ${p.slice(-3)}` : "");

/**
 * Subscrição do MIURA: plano, utilização, forma de pagamento e histórico.
 * TODO(pagamentos): alterações e cancelamento passam por Server Actions e pelo prestador;
 * os recibos vêm do servidor.
 */
export function Subscricao() {
  const { user, billing, changePlan, cancelSubscription, resumeSubscription } = useSession();
  const { empresas } = useEmpresa();
  const { batches } = useStore();
  const today = useToday();
  const [dialog, setDialog] = useState<"plan" | "method" | "cancel" | null>(null);

  const plan = getPlan(user.subscription.plan);
  const price = planPrice(plan, user.subscription.billing);
  const cancelled = billing.status === "cancelada";
  const month = today.slice(0, 7);
  const docsThisMonth = month ? batches.filter((b) => b.submittedAt.startsWith(month)).reduce((n, b) => n + b.documentCount, 0) : 0;
  const { empresas: maxEmpresas, documentos: maxDocs } = plan.limits;

  return (
    <div className="space-y-6">
      {cancelled && (
        <div className="intro flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-amber-200 bg-amber-50 px-4 py-3 text-[15px] text-amber-900">
          <span>
            Subscrição cancelada. Mantém o acesso até <span className="font-medium">{formatDateLong(billing.renewsAt)}</span>; depois os dados ficam guardados, só para consulta.
          </span>
          <Button size="sm" onClick={() => (resumeSubscription(), toast.success("Subscrição retomada", { description: `Renova a ${formatDateLong(billing.renewsAt)}.` }))}>
            Retomar subscrição
          </Button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Plano" icon={Wallet01Icon} value={plan.name} hint={`${BILLING_LABEL[user.subscription.billing]} · ${cancelled ? "cancelado" : "activo"}`} />
        <StatCard
          label={cancelled ? "Acesso até" : "Próxima renovação"}
          icon={Calendar03Icon}
          value={formatDateLong(billing.renewsAt)}
          hint={cancelled ? "Sem mais cobranças" : price === null ? "Valor combinado" : `${formatKz(price)} · ${METHOD_LABEL[billing.method.kind]}`}
          delay={50}
        />
        <StatCard
          label="Empresas"
          icon={Building03Icon}
          value={empresas.length}
          suffix={maxEmpresas ? `de ${maxEmpresas}` : undefined}
          meter={maxEmpresas ? { value: empresas.length, total: maxEmpresas } : undefined}
          tone={maxEmpresas && empresas.length > maxEmpresas ? "red" : undefined}
          hint={maxEmpresas ? `${Math.max(maxEmpresas - empresas.length, 0)} por registar no plano` : "Sem limite"}
          delay={100}
        />
        <StatCard
          label="Documentos este mês"
          icon={File02Icon}
          value={docsThisMonth}
          meter={maxDocs ? { value: docsThisMonth, total: maxDocs } : undefined}
          tone={maxDocs && docsThisMonth > maxDocs ? "red" : undefined}
          hint={maxDocs ? `de ${maxDocs.toLocaleString("pt-AO")} incluídos no plano` : "Volume à medida"}
          delay={150}
        />
      </div>

      <Group
        title="Plano actual"
        icon={Wallet01Icon}
        delay={200}
        action={
          <>
            <Button size="sm" variant="outline" onClick={() => setDialog("plan")}>
              Mudar de plano
            </Button>
            {!cancelled && (
              <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700" onClick={() => setDialog("cancel")}>
                Cancelar subscrição
              </Button>
            )}
          </>
        }
      >
        <div className="grid gap-5 p-4 md:grid-cols-[1fr_auto] md:items-center">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-[18px] font-medium">
              {plan.name}
              <StatusPill tone={cancelled ? "amber" : "green"}>{cancelled ? "Cancelada" : "Activa"}</StatusPill>
            </p>
            <p className="mt-1 text-[15px] text-neutral-500">{plan.summary}. Cliente desde {formatDateLong(billing.startedAt)}.</p>
            <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-[14px] text-neutral-600 sm:grid-cols-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="size-1.5 shrink-0 rounded-[2px] bg-brand-600" aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[12px] border border-neutral-200 bg-neutral-50 px-5 py-4 md:min-w-[260px] md:text-right">
            {price === null ? (
              <p className="text-[22px] font-medium">Valor combinado</p>
            ) : (
              <p className="text-[28px] leading-none font-medium tabular-nums">
                {kzValue(price)}
                <span className="ml-1.5 text-[14px] font-normal text-neutral-500">{PER[user.subscription.billing]}</span>
              </p>
            )}
            {user.subscription.billing === "mensal" && plan.priceCents !== null && (
              <button
                type="button"
                onClick={() => setDialog("plan")}
                className="mt-2.5 cursor-pointer text-[14px] font-medium text-brand-700 hover:underline"
              >
                Passar a anual e poupar {formatKz(annualSaving(plan))}
              </button>
            )}
          </div>
        </div>
      </Group>

      <Group
        title="Forma de pagamento"
        icon={CreditCardIcon}
        delay={250}
        action={
          <Button size="sm" variant="outline" onClick={() => setDialog("method")}>
            Alterar
          </Button>
        }
      >
        <div className="flex flex-wrap items-center gap-3 p-4">
          <span className="grid size-10 place-items-center rounded-[10px] border border-neutral-200 bg-neutral-50 text-[13px] font-semibold text-neutral-600">
            {billing.method.kind === "express" ? "MCX" : "REF"}
          </span>
          <div>
            <p className="text-[15px] font-medium">{METHOD_LABEL[billing.method.kind]}</p>
            <p className="text-[14px] text-neutral-500">
              {billing.method.kind === "express"
                ? `${maskedPhone(billing.method.phone)} · aceita o pedido na aplicação, no dia da renovação`
                : "Enviamos a entidade e a referência por email, 5 dias antes da renovação"}
            </p>
          </div>
        </div>
      </Group>

      <PaymentsTable payments={billing.payments} />

      <PlanDialog open={dialog === "plan"} onClose={() => setDialog(null)} empresasCount={empresas.length} onChange={changePlan} />
      <MethodDialog open={dialog === "method"} onClose={() => setDialog(null)} />
      <Dialog open={dialog === "cancel"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[18px]">Cancelar a subscrição?</DialogTitle>
            <DialogDescription className="text-[15px]">
              Mantém o acesso até {formatDateLong(billing.renewsAt)} e não há mais cobranças. Os documentos, mapas e o histórico ficam guardados; pode retomar a
              subscrição a qualquer momento.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>
              Manter subscrição
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                cancelSubscription();
                setDialog(null);
                toast.success("Subscrição cancelada", { description: `Acesso até ${formatDateLong(billing.renewsAt)}.` });
              }}
            >
              Cancelar subscrição
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PaymentsTable({ payments }: { payments: PaymentRecord[] }) {
  return (
    <Group title="Histórico de pagamentos" icon={Invoice01Icon} count={payments.length} delay={300} bodyClassName="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse">
          <thead>
            <tr>
              <th className={th}>Data</th>
              <th className={th}>Descrição</th>
              <th className={th}>Período</th>
              <th className={th}>Forma</th>
              <th className={cn(th, "text-right")}>Valor (Kz)</th>
              <th className={th}>Estado</th>
              <th className={th}>Recibo</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => {
              const s = PAYMENT_STATUS[p.status];
              return (
                <tr key={p.id} className={tr}>
                  <td className={cn(td, "tabular-nums")}>{formatDate(p.date)}</td>
                  <td className={td}>
                    Plano {getPlan(p.plan).name} · {BILLING_LABEL[p.billing].toLowerCase()}
                  </td>
                  <td className={cn(td, "tabular-nums")}>
                    {formatDate(p.periodStart)} – {formatDate(p.periodEnd)}
                  </td>
                  <td className={td}>{METHOD_LABEL[p.method]}</td>
                  <td className={cn(td, "text-right tabular-nums")}>{kzValue(p.amountCents)}</td>
                  <td className={td}>
                    <StatusPill tone={s.tone}>{s.label}</StatusPill>
                  </td>
                  <td className={td}>
                    {p.receipt ? (
                      <button
                        type="button"
                        onClick={() => toast.info(`Recibo ${p.receipt}`, { description: "Os recibos ficam disponíveis para descarregar quando os pagamentos estiverem ligados." })}
                        className="cursor-pointer text-[14px] font-medium text-brand-700 tabular-nums hover:underline"
                      >
                        {p.receipt}
                      </button>
                    ) : (
                      <span className="text-[14px] text-neutral-400">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Group>
  );
}

function PlanDialog({ open, onClose, empresasCount, onChange }: { open: boolean; onClose: () => void; empresasCount: number; onChange: (s: { plan: PlanId; billing: Billing }) => void }) {
  const { user, billing } = useSession();
  const [planId, setPlanId] = useState<PlanId>(user.subscription.plan);
  const [period, setPeriod] = useState<Billing>(user.subscription.billing);
  const plan = getPlan(planId);
  const price = planPrice(plan, period);
  const same = planId === user.subscription.plan && period === user.subscription.billing;
  const tooSmall = plan.limits.empresas !== null && empresasCount > plan.limits.empresas;

  function confirm() {
    if (plan.priceCents === null) {
      // TODO(pagamentos): enviar o pedido à equipa comercial.
      toast.success("Pedido enviado", { description: "A equipa MIURA entra em contacto para combinar o plano Personalizado." });
      return onClose();
    }
    onChange({ plan: planId, billing: period });
    toast.success(`Plano ${plan.name} · ${BILLING_LABEL[period].toLowerCase()}`, { description: `O novo valor, ${formatKz(price ?? 0)}, aplica-se na renovação de ${formatDateLong(billing.renewsAt)}.` });
    onClose();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) return;
        onClose();
        setPlanId(user.subscription.plan);
        setPeriod(user.subscription.billing);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-[18px]">Mudar de plano</DialogTitle>
          <DialogDescription className="text-[15px]">O plano actual mantém-se até {formatDateLong(billing.renewsAt)}. O novo valor aplica-se a partir daí.</DialogDescription>
        </DialogHeader>
        <BillingToggle value={period} onChange={setPeriod} />
        <RadioGroup value={planId} onValueChange={(v) => setPlanId(v as PlanId)} aria-label="Plano" className="gap-2.5">
          {PLANS.map((p) => {
            const value = planPrice(p, period);
            return (
              <OptionCard
                key={p.id}
                id={`plan-${p.id}`}
                value={p.id}
                checked={planId === p.id}
                label={p.id === user.subscription.plan ? `${p.name} · actual` : p.name}
                text={p.summary}
                end={<span className="text-right text-[14px] font-medium whitespace-nowrap tabular-nums">{value === null ? "Combinado" : `${kzValue(value)} ${PER[period]}`}</span>}
              />
            );
          })}
        </RadioGroup>
        {tooSmall && (
          <p className="rounded-[10px] border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[14px] text-amber-800">
            Tem {empresasCount} empresas e o plano {plan.name} inclui {plan.limits.empresas}. Para mudar, arquive as empresas que já não acompanha.
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={confirm} disabled={same || tooSmall}>
            {plan.priceCents === null ? "Pedir proposta" : "Mudar de plano"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MethodDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { billing, setPaymentMethod } = useSession();
  const [kind, setKind] = useState<PaymentMethod["kind"]>(billing.method.kind);
  const [phone, setPhone] = useState(billing.method.kind === "express" ? maskPhone(billing.method.phone) : "");
  const [error, setError] = useState<string | null>(null);

  function save() {
    if (kind === "express") {
      const parsed = phoneSchema.safeParse(phone);
      if (!parsed.success) return setError(parsed.error.issues[0].message);
      setPaymentMethod({ kind: "express", phone: parsed.data });
    } else setPaymentMethod({ kind: "referencia" });
    toast.success("Forma de pagamento actualizada", { description: `Usada a partir da renovação de ${formatDateLong(billing.renewsAt)}.` });
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[18px]">Forma de pagamento</DialogTitle>
          <DialogDescription className="text-[15px]">Usada nas próximas renovações.</DialogDescription>
        </DialogHeader>
        <RadioGroup value={kind} onValueChange={(v) => (setKind(v as PaymentMethod["kind"]), setError(null))} aria-label="Forma de pagamento" className="gap-2.5">
          <OptionCard id="m-express" value="express" checked={kind === "express"} label="Multicaixa Express" text="Aceita o pedido na aplicação, no dia da renovação." />
          <OptionCard id="m-ref" value="referencia" checked={kind === "referencia"} label="Pagamento por referência" text="Paga num ATM ou na aplicação do banco." />
        </RadioGroup>
        {kind === "express" && (
          <Field data-invalid={error ? true : undefined}>
            <FieldLabel htmlFor="m-phone">Telemóvel do Multicaixa Express</FieldLabel>
            <PhoneInput id="m-phone" value={phone} onChange={(v) => (setPhone(v), setError(null))} aria-invalid={error ? true : undefined} />
            {error && <FieldError>{error}</FieldError>}
          </Field>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={save}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
