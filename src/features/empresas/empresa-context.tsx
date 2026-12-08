"use client";

import { createContext, useContext, useState } from "react";
import { EMPRESAS, type Empresa } from "./data";

type EmpresaContextValue = {
  empresas: Empresa[];
  current: Empresa;
  select: (id: string) => void;
  add: (e: Omit<Empresa, "id">) => Empresa;
};

const EmpresaContext = createContext<EmpresaContextValue | null>(null);

export function EmpresaProvider({ children }: { children: React.ReactNode }) {
  const [empresas, setEmpresas] = useState(EMPRESAS);
  const [currentId, setCurrentId] = useState(EMPRESAS[0].id);
  const current = empresas.find((e) => e.id === currentId) ?? empresas[0];

  function add(input: Omit<Empresa, "id">) {
    const empresa = { ...input, id: crypto.randomUUID() };
    setEmpresas((prev) => [...prev, empresa]);
    return empresa;
  }

  return <EmpresaContext value={{ empresas, current, select: setCurrentId, add }}>{children}</EmpresaContext>;
}

export function useEmpresa() {
  const ctx = useContext(EmpresaContext);
  if (!ctx) throw new Error("useEmpresa deve ser usado dentro de <EmpresaProvider>");
  return ctx;
}
