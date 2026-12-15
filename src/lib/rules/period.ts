/**
 * Período e natureza de um envio, deduzidos dos documentos (sem perguntar ao contabilista).
 * Funções puras: só olham para as datas e os NIF já lidos.
 */

export type Period = { start: string; end: string };

export type PeriodSuggestion = {
  period: Period;
  /** Documentos com data dentro do mês sugerido */
  inside: number;
  /** Documentos com data noutro mês */
  outside: number;
  /** Documentos sem data legível */
  undated: number;
};

const ISO = /^(\d{4})-(\d{2})-\d{2}$/;

function lastDay(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Sugere o mês com mais documentos. Em empate, o mês mais recente.
 * Devolve `null` quando nenhuma data é legível: o período fica por determinar.
 */
export function suggestPeriod(dates: (string | null)[]): PeriodSuggestion | null {
  const counts = new Map<string, number>();
  let undated = 0;
  for (const d of dates) {
    const m = d ? ISO.exec(d) : null;
    if (!m) {
      undated++;
      continue;
    }
    const key = `${m[1]}-${m[2]}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  if (counts.size === 0) return null;
  const [month, inside] = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]))[0];
  const [y, mo] = month.split("-").map(Number);
  const dated = dates.length - undated;
  return {
    period: { start: `${month}-01`, end: `${month}-${String(lastDay(y, mo)).padStart(2, "0")}` },
    inside,
    outside: dated - inside,
    undated,
  };
}

const digits = (nif: string | null) => (nif ?? "").replace(/\D/g, "");

/**
 * Compra ou venda, comparando o NIF da empresa com os NIF do documento.
 * Emitida pela empresa → venda; emitida para a empresa → compra.
 * Sem correspondência (ou ambígua) → `null`: fica por identificar e vai a revisão.
 * TODO(worker): chamar depois da extracção, quando o NIF do adquirente também for lido.
 */
export function detectKind(companyNif: string, issuerNif: string | null, customerNif: string | null): "compras" | "vendas" | null {
  const company = digits(companyNif);
  if (!company) return null;
  const isIssuer = digits(issuerNif) === company;
  const isCustomer = digits(customerNif) === company;
  if (isIssuer === isCustomer) return null;
  return isIssuer ? "vendas" : "compras";
}
