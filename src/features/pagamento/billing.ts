import type { Billing, PlanId } from "./plans";

/**
 * Estado da subscrição e pagamentos.
 * DEMONSTRAÇÃO: dados de exemplo em memória.
 * TODO(pagamentos): vem do servidor (subscrição, pagamentos confirmados pelo prestador e recibos).
 */

export type PaymentMethod = { kind: "express"; phone: string } | { kind: "referencia" };

export type PaymentStatus = "pago" | "pendente" | "falhado";

export type PaymentRecord = {
  id: string;
  /** aaaa-mm-dd */
  date: string;
  plan: PlanId;
  billing: Billing;
  periodStart: string;
  periodEnd: string;
  amountCents: number;
  method: PaymentMethod["kind"];
  status: PaymentStatus;
  /** Número do recibo; só existe quando está pago. */
  receipt?: string;
};

export type BillingState = {
  status: "activa" | "cancelada";
  startedAt: string;
  /** Próxima renovação (ou fim do acesso, se cancelada). */
  renewsAt: string;
  method: PaymentMethod;
  payments: PaymentRecord[];
};

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: "green" | "amber" | "red" }> = {
  pago: { label: "Pago", tone: "green" },
  pendente: { label: "Pendente", tone: "amber" },
  falhado: { label: "Falhado", tone: "red" },
};

export const METHOD_LABEL: Record<PaymentMethod["kind"], string> = { express: "Multicaixa Express", referencia: "Referência" };

/** Soma meses ou um ano a uma data ISO (aaaa-mm-dd), mantendo o dia quando possível. */
export function addPeriod(iso: string, billing: Billing): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = billing === "anual" ? 12 : 1;
  const total = m - 1 + months;
  const year = y + Math.floor(total / 12);
  const month = total % 12;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${year}-${p(month + 1)}-${p(Math.min(d, last))}`;
}

/** Dia anterior a uma data ISO. */
export function dayBefore(iso: string): string {
  const t = new Date(`${iso}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() - 1);
  return t.toISOString().slice(0, 10);
}

const seedPayment = (n: number, start: string): PaymentRecord => ({
  id: `pg-${n}`,
  date: start,
  plan: "gabinete",
  billing: "mensal",
  periodStart: start,
  periodEnd: dayBefore(addPeriod(start, "mensal")),
  amountCents: 95_000_00,
  method: "express",
  status: "pago",
  receipt: `MIURA-2026-${String(n).padStart(4, "0")}`,
});

export const SEED_BILLING: BillingState = {
  status: "activa",
  startedAt: "2026-08-08",
  renewsAt: "2027-01-08",
  method: { kind: "express", phone: "923456789" },
  payments: [
    seedPayment(412, "2026-12-08"),
    seedPayment(318, "2026-11-08"),
    seedPayment(207, "2026-10-08"),
    // Setembro: a primeira tentativa falhou e foi paga no dia seguinte.
    { ...seedPayment(132, "2026-09-08"), id: "pg-132", date: "2026-09-09" },
    { ...seedPayment(131, "2026-09-08"), id: "pg-131", status: "falhado", receipt: undefined },
    seedPayment(54, "2026-08-08"),
  ],
};
