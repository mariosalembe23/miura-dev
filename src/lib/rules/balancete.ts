/** Validação do balancete antes de o aceitar como saldos iniciais (CLAUDE.md §3.3). */

export type BalanceteLine = { account: string; name: string; debitCents: number; creditCents: number };
export type AccountNature = "devedora" | "credora" | "mista";
export type BalanceteIssue = { account: string; rule: string; reason: string };

export type BalanceteCheck = {
  totalDebitCents: number;
  totalCreditCents: number;
  balanced: boolean;
  issues: BalanceteIssue[];
};

export function validateBalancete(lines: BalanceteLine[], plan: Map<string, AccountNature>): BalanceteCheck {
  const totalDebitCents = lines.reduce((a, l) => a + l.debitCents, 0);
  const totalCreditCents = lines.reduce((a, l) => a + l.creditCents, 0);
  const issues: BalanceteIssue[] = [];

  for (const l of lines) {
    const nature = plan.get(l.account);
    if (!nature) {
      issues.push({ account: l.account, rule: "B02", reason: "Conta não existe no plano de contas da empresa." });
      continue;
    }
    const balance = l.debitCents - l.creditCents;
    if (nature === "devedora" && balance < 0) {
      issues.push({ account: l.account, rule: "B03", reason: "Conta de natureza devedora com saldo credor." });
    } else if (nature === "credora" && balance > 0) {
      issues.push({ account: l.account, rule: "B03", reason: "Conta de natureza credora com saldo devedor." });
    }
  }

  return { totalDebitCents, totalCreditCents, balanced: totalDebitCents === totalCreditCents, issues };
}
