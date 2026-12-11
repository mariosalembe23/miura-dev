"use client";

import { Fragment, useLayoutEffect, useState } from "react";

/**
 * O Next mantém as páginas anteriores escondidas, com o estado intacto. Aqui o conteúdo recomeça do
 * zero ao sair, para não guardar palavras-passe nem deixar formulários presos em "a carregar".
 */
export function FreshOnLeave({ children }: { children: React.ReactNode }) {
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((v) => v + 1), []);
  return <Fragment key={visit}>{children}</Fragment>;
}
