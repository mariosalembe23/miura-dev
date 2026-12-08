/** Normalização de texto lido nos documentos (datas e NIF). */

/** "12/11/2026", "12-11-2026" ou "2026-11-12" → "2026-11-12". `null` se não for uma data válida. */
export function parseDatePt(text: string | null | undefined): string | null {
  if (!text) return null;
  const t = text.trim();
  let y: number, m: number, d: number;
  let match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t);
  if (match) [d, m, y] = [Number(match[1]), Number(match[2]), Number(match[3])];
  else if ((match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t))) [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  else return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** Remove espaços e pontuação do NIF lido. */
export function normalizeNif(text: string | null | undefined): string | null {
  if (!text) return null;
  const n = text.replace(/[\s.\-/]/g, "").toUpperCase();
  return n || null;
}
