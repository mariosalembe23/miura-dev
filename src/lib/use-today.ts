"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function todayIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * Data de hoje (aaaa-mm-dd) lida só no browser. Na pré-renderização devolve "",
 * para a página não ficar presa a uma data fixa.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribe, todayIso, () => "");
}
