/**
 * Depreciação pelo método das quotas constantes (linha recta), em cêntimos.
 * No ano de aquisição conta-se por duodécimos a partir do mês de aquisição (inclusive).
 * As vidas úteis por defeito são sugestões: confirmar na tabela legal aplicável (questão em aberto).
 */

export type DepreciationRow = {
  year: number;
  months: number;
  quotaCents: number;
  accumulatedCents: number;
  bookValueCents: number;
};

export function depreciationSchedule(costCents: number, acquisitionIso: string, usefulLifeYears: number): DepreciationRow[] {
  const [y, m] = acquisitionIso.split("-").map(Number);
  const totalMonths = usefulLifeYears * 12;
  const monthly = costCents / totalMonths;
  const rows: DepreciationRow[] = [];
  let monthsDone = 0;
  let accumulated = 0;
  let year = y;
  let firstMonths = 12 - m + 1;

  while (monthsDone < totalMonths) {
    const months = Math.min(firstMonths, totalMonths - monthsDone);
    monthsDone += months;
    // Última quota absorve o arredondamento para fechar exactamente no custo.
    const target = monthsDone === totalMonths ? costCents : Math.round(monthly * monthsDone);
    const quota = target - accumulated;
    accumulated = target;
    rows.push({ year, months, quotaCents: quota, accumulatedCents: accumulated, bookValueCents: costCents - accumulated });
    year += 1;
    firstMonths = 12;
  }
  return rows;
}

/** Depreciação acumulada até ao fim de um ano (inclusive). */
export function accumulatedAt(costCents: number, acquisitionIso: string, usefulLifeYears: number, year: number): number {
  const rows = depreciationSchedule(costCents, acquisitionIso, usefulLifeYears);
  const upTo = rows.filter((r) => r.year <= year);
  return upTo.length ? upTo[upTo.length - 1].accumulatedCents : 0;
}

/**
 * Depreciação acumulada até ao fim do mês de uma data (duodécimos, mês de aquisição inclusive).
 * Usada para conciliar o mapa de meios fixos com o balancete numa data de referência.
 */
export function accumulatedUntil(costCents: number, acquisitionIso: string, usefulLifeYears: number, untilIso: string): number {
  const [y, m] = acquisitionIso.split("-").map(Number);
  const [uy, um] = untilIso.split("-").map(Number);
  const totalMonths = usefulLifeYears * 12;
  const elapsed = Math.min(totalMonths, Math.max(0, (uy - y) * 12 + (um - m) + 1));
  return elapsed === totalMonths ? costCents : Math.round((costCents * elapsed) / totalMonths);
}
