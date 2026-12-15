/** Enquadramento fiscal em vigor numa data, a partir do histórico de alterações (só inserção). */

export type RegimeEntry<T> = { from: string; at: string } & T;

/**
 * A alteração com a data de efeito mais recente que não seja posterior à data pedida.
 * Em empate de data de efeito, ganha a registada mais tarde. `null` se nenhuma se aplica.
 */
export function regimeAt<T>(changes: RegimeEntry<T>[], isoDate: string): RegimeEntry<T> | null {
  let best: RegimeEntry<T> | null = null;
  for (const c of changes) {
    if (c.from > isoDate) continue;
    if (!best || c.from > best.from || (c.from === best.from && c.at > best.at)) best = c;
  }
  return best;
}
