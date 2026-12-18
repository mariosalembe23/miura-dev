/** Formatação no padrão angolano: 1 234 567,89 Kz e dd/mm/aaaa. */

/** Valor em cêntimos sem moeda nem decimais, para preços redondos: 35 000. */
export function formatAmount(cents: number): string {
  return Math.trunc(cents / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** Formata um valor em cêntimos (inteiro) como Kz. */
export function formatKz(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.trunc(cents));
  const units = Math.floor(abs / 100).toString();
  const decimals = (abs % 100).toString().padStart(2, "0");
  const grouped = units.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${negative ? "-" : ""}${grouped},${decimals} Kz`;
}

/** Formata uma data ISO (aaaa-mm-dd) como dd/mm/aaaa sem depender do fuso horário. */
export function formatDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const [, y, m, d] = match;
  return `${d}/${m}/${y}`;
}

const MONTHS_SHORT = ["Jan.", "Fev.", "Mar.", "Abr.", "Mai.", "Jun.", "Jul.", "Ago.", "Set.", "Out.", "Nov.", "Dez."];

/** Data por extenso curto, para texto fora das tabelas: "20 de Out. 2026". Nas tabelas usa-se formatDate (dd/mm/aaaa). */
export function formatDateLong(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const [, y, m, d] = match;
  return `${Number(d)} de ${MONTHS_SHORT[Number(m) - 1]} ${y}`;
}

/** Data e hora fora das tabelas: "20 de Out. 2026 às 09:16". */
export function formatDateTimeLong(iso: string): string {
  const time = /T(\d{2}):(\d{2})/.exec(iso);
  return time ? `${formatDateLong(iso)} às ${time[1]}:${time[2]}` : formatDateLong(iso);
}

/** Devolve a data ISO do dia anterior (para a data de referência do balancete). */
export function previousDay(iso: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const date = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3]));
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

/** Data ISO do dia seguinte (início do período a que um balancete dá os saldos). */
export function nextDay(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

/** Período compacto: "01/11 – 30/11/2026" no mesmo ano, senão datas completas. */
export function formatPeriod(startIso: string, endIso: string): string {
  if (startIso.slice(0, 4) === endIso.slice(0, 4)) {
    return `${formatDate(startIso).slice(0, 5)} – ${formatDate(endIso)}`;
  }
  return `${formatDate(startIso)} – ${formatDate(endIso)}`;
}
