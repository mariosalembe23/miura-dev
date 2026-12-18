/**
 * Duplicados lógicos: o mesmo emitente (NIF), o mesmo número e a mesma data.
 * O hash do ficheiro apanha cópias exactas no envio; esta regra apanha a mesma factura
 * digitalizada duas vezes ou enviada em ficheiros diferentes.
 */
export type DuplicateCandidate = { id: string; issuerNif: string | null; number: string | null; date: string | null };

const norm = (v: string | null) => (v ?? "").replace(/\s+/g, "").toUpperCase();

/** Chave do documento, ou null quando falta algum dos três dados (nada é presumido). */
export function duplicateKey(d: DuplicateCandidate): string | null {
  const nif = norm(d.issuerNif);
  const number = norm(d.number);
  if (!nif || !number || !d.date) return null;
  return `${nif}|${number}|${d.date}`;
}

/** Para cada documento com duplicados, os ids dos outros documentos com a mesma chave. */
export function findDuplicates(docs: DuplicateCandidate[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const d of docs) {
    const key = duplicateKey(d);
    if (!key) continue;
    groups.set(key, [...(groups.get(key) ?? []), d.id]);
  }
  const out = new Map<string, string[]>();
  for (const ids of groups.values()) {
    if (ids.length < 2) continue;
    for (const id of ids) out.set(id, ids.filter((x) => x !== id));
  }
  return out;
}
