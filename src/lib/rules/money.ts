/**
 * Valores monetários em cêntimos (inteiros). Nunca float para guardar valores.
 * Formato angolano: "1 234 567,89" (espaço nos milhares, vírgula nas décimas).
 */

/** Converte texto lido no documento ("85 000,00", "85.000,00", "85000") em cêntimos. `null` se não for um valor. */
export function parseKz(text: string | null | undefined): number | null {
  if (text == null) return null;
  const clean = text.replace(/kz|aoa/gi, "").replace(/[\s ]/g, "").trim();
  if (!clean) return null;
  // Último separador (vírgula ou ponto) seguido de 1–2 dígitos é o decimal; os restantes são milhares.
  const m = /^(-?)([\d.,]*?)(?:[.,](\d{1,2}))?$/.exec(clean);
  if (!m) return null;
  const [, sign, intPart, dec = ""] = m;
  const digits = intPart.replace(/[.,]/g, "");
  if (!/^\d+$/.test(digits || "0")) return null;
  const cents = Number(digits || "0") * 100 + Number(dec.padEnd(2, "0"));
  if (!Number.isFinite(cents)) return null;
  return sign ? -cents : cents;
}

/** Converte uma taxa lida ("14%", "14", "14,0 %") em número. */
export function parseRate(text: string | null | undefined): number | null {
  if (text == null) return null;
  const m = /^\s*(\d{1,2}(?:[.,]\d+)?)\s*%?\s*$/.exec(text);
  return m ? Number(m[1].replace(",", ".")) : null;
}

/** IVA = base × taxa, arredondado ao cêntimo (meio para cima). */
export function ivaFromBase(baseCents: number, ratePercent: number): number {
  return Math.round((baseCents * ratePercent) / 100);
}

/** Formata cêntimos como "1 234,56" (sem moeda). */
export function formatCents(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.trunc(cents));
  const units = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${negative ? "-" : ""}${units},${String(abs % 100).padStart(2, "0")}`;
}

/** Tolerância de arredondamento aceite nas comparações (1 Kz). */
export const TOLERANCE_CENTS = 100;
