/**
 * Balancete processado: saldos iniciais (balancete confirmado) + movimentos dos lançamentos aprovados.
 * Aritmética em cêntimos, sem arredondamentos.
 */
import type { EntryLine } from "./entries";

export type OpeningLine = { account: string; debitCents: number; creditCents: number };

export type TrialBalanceLine = {
  account: string;
  /** Movimentos do período */
  debitCents: number;
  creditCents: number;
  /** Saldo final (inicial + movimentos), num só lado */
  debitBalanceCents: number;
  creditBalanceCents: number;
};

export function trialBalance(opening: OpeningLine[], movements: EntryLine[]): TrialBalanceLine[] {
  const acc = new Map<string, { open: number; debit: number; credit: number }>();
  const get = (code: string) => {
    let a = acc.get(code);
    if (!a) acc.set(code, (a = { open: 0, debit: 0, credit: 0 }));
    return a;
  };
  for (const o of opening) get(o.account).open += o.debitCents - o.creditCents;
  for (const m of movements) {
    const a = get(m.account);
    if (m.side === "D") a.debit += m.amountCents;
    else a.credit += m.amountCents;
  }
  return [...acc.entries()].map(([account, a]) => {
    const balance = a.open + a.debit - a.credit;
    return {
      account,
      debitCents: a.debit,
      creditCents: a.credit,
      debitBalanceCents: balance > 0 ? balance : 0,
      creditBalanceCents: balance < 0 ? -balance : 0,
    };
  });
}

export function trialBalanceTotals(lines: TrialBalanceLine[]) {
  return lines.reduce(
    (t, l) => ({
      debitCents: t.debitCents + l.debitCents,
      creditCents: t.creditCents + l.creditCents,
      debitBalanceCents: t.debitBalanceCents + l.debitBalanceCents,
      creditBalanceCents: t.creditBalanceCents + l.creditBalanceCents,
    }),
    { debitCents: 0, creditCents: 0, debitBalanceCents: 0, creditBalanceCents: 0 },
  );
}
