/** Lançamentos: linhas a débito e a crédito, sempre equilibradas. */

export type Side = "D" | "C";
export type EntryLine = { side: Side; account: string; amountCents: number };

export function totals(lines: EntryLine[]) {
  const debit = lines.filter((l) => l.side === "D").reduce((a, l) => a + l.amountCents, 0);
  const credit = lines.filter((l) => l.side === "C").reduce((a, l) => a + l.amountCents, 0);
  return { debit, credit, difference: debit - credit };
}

export function isBalanced(lines: EntryLine[]): boolean {
  return lines.length > 0 && totals(lines).difference === 0;
}

export type Classification = {
  journal: string;
  /** Conta de custo/activo (compras) ou de proveito (vendas) */
  mainAccount: string;
  /** Conta de IVA (suportado nas compras, liquidado nas vendas) */
  vatAccount: string;
  /** Conta do terceiro (fornecedor ou cliente) */
  partyAccount: string;
};

/**
 * Constrói o lançamento a partir dos valores normalizados.
 * Compras: D custo (base) + D IVA suportado (IVA) / C fornecedor (total).
 * Vendas:  D cliente (total) / C proveito (base) + C IVA liquidado (IVA).
 * Sem IVA (0) não gera linha de IVA.
 * `vatDeductible: false` (empresa sem direito à dedução): nas compras o IVA integra o custo,
 * D custo (base + IVA) / C fornecedor (total), sem linha de IVA.
 */
export function buildEntry(
  kind: "compras" | "vendas",
  c: Classification,
  baseCents: number,
  vatCents: number,
  opts: { vatDeductible?: boolean } = {},
): EntryLine[] {
  const total = baseCents + vatCents;
  if (kind === "compras" && opts.vatDeductible === false) {
    return [{ side: "D", account: c.mainAccount, amountCents: total }, { side: "C", account: c.partyAccount, amountCents: total }];
  }
  const vatLine: EntryLine[] = vatCents > 0 ? [{ side: kind === "compras" ? "D" : "C", account: c.vatAccount, amountCents: vatCents }] : [];
  if (kind === "compras") {
    return [{ side: "D", account: c.mainAccount, amountCents: baseCents }, ...vatLine, { side: "C", account: c.partyAccount, amountCents: total }];
  }
  return [{ side: "D", account: c.partyAccount, amountCents: total }, { side: "C", account: c.mainAccount, amountCents: baseCents }, ...vatLine];
}
