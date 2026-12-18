"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { isValidNif } from "@/lib/rules/validation";
import { cn } from "@/lib/utils";
import { EMPRESAS } from "./data";

/**
 * DEMONSTRAÇÃO: contribuintes conhecidos, para testar sem a API.
 * TODO(API): consulta do NIF no serviço da AGT (no servidor, nunca com chaves no cliente).
 * O nome devolvido é o registado na AGT; nada é preenchido por suposição.
 */
const DEMO_DIRECTORY: Record<string, string> = {
  ...Object.fromEntries(EMPRESAS.map((e) => [e.nif, e.name])),
  "5417038299": "Benguela Têxteis, Lda",
  "5000123456": "Huíla Agro-Pecuária, SA",
  "5401998877": "Lobito Serviços Logísticos, Lda",
};

export async function lookupNif(nif: string): Promise<string | null> {
  await new Promise((r) => setTimeout(r, 700));
  return DEMO_DIRECTORY[nif] ?? null;
}

export type NifLookup = {
  nif: string;
  status: "idle" | "invalid" | "loading" | "found" | "not_found" | "taken";
  /** Nome registado na AGT; vazio enquanto não for encontrado. */
  name: string;
};

const clean = (nif: string) => nif.replace(/\s/g, "").toUpperCase();

/** Consulta o NIF quando tem um formato válido. `taken`: NIF das empresas já registadas. */
export function useNifLookup(nif: string, taken: string[] = []): NifLookup {
  const n = clean(nif);
  const valid = isValidNif(n);
  const [result, setResult] = useState<{ nif: string; name: string | null } | null>(null);

  useEffect(() => {
    if (!valid) return;
    let alive = true;
    lookupNif(n).then((name) => alive && setResult({ nif: n, name }));
    return () => {
      alive = false;
    };
  }, [n, valid]);

  if (!n) return { nif: n, status: "idle", name: "" };
  if (!valid) return { nif: n, status: "invalid", name: "" };
  if (taken.map(clean).includes(n)) return { nif: n, status: "taken", name: "" };
  if (result?.nif !== n) return { nif: n, status: "loading", name: "" };
  return result.name ? { nif: n, status: "found", name: result.name } : { nif: n, status: "not_found", name: "" };
}

/** Erro a mostrar no NIF ao submeter; null quando a empresa foi encontrada. */
export function nifError(lookup: NifLookup): string | null {
  switch (lookup.status) {
    case "found":
      return null;
    case "idle":
      return "Indique o NIF da empresa.";
    case "invalid":
      return "NIF inválido: 10 algarismos (pessoa colectiva).";
    case "loading":
      return "Aguarde a consulta do NIF.";
    case "taken":
      return "Esta empresa já está registada no MIURA.";
    case "not_found":
      return "Não encontrámos este NIF. Confirme o número.";
  }
}

type Props = {
  idPrefix: string;
  nif: string;
  onNifChange: (v: string) => void;
  lookup: NifLookup;
  /** Erro vindo do submit (ex.: NIF em falta). */
  error?: string;
  inputClassName?: string;
};

/** NIF primeiro; a firma vem do NIF e não se edita. */
export function NifFirmFields({ idPrefix, nif, onNifChange, lookup, error, inputClassName }: Props) {
  const live =
    lookup.status === "taken" || lookup.status === "not_found" || (lookup.status === "invalid" && lookup.nif.length >= 10) ? nifError(lookup) : null;
  const shown = live ?? error;

  return (
    <>
      <Field data-invalid={shown ? true : undefined}>
        <FieldLabel htmlFor={`${idPrefix}-nif`}>NIF</FieldLabel>
        <Input
          id={`${idPrefix}-nif`}
          inputMode="numeric"
          autoComplete="off"
          value={nif}
          onChange={(e) => onNifChange(e.target.value)}
          placeholder="5417038291"
          aria-invalid={shown ? true : undefined}
          className={inputClassName}
        />
        {shown ? <FieldError className="text-[13px]">{shown}</FieldError> : <FieldDescription>O nome da empresa é lido a partir do NIF.</FieldDescription>}
      </Field>
      <Field>
        <FieldLabel htmlFor={`${idPrefix}-firm`}>Firma / denominação social</FieldLabel>
        <div className="relative">
          <Input
            id={`${idPrefix}-firm`}
            readOnly
            tabIndex={-1}
            value={lookup.name}
            placeholder={lookup.status === "loading" ? "A consultar o NIF…" : "Preenchida a partir do NIF"}
            className={cn(inputClassName, "cursor-default", lookup.status === "loading" && "pr-11")}
          />
          {lookup.status === "loading" && (
            <HugeiconsIcon icon={Loading03Icon} size={18} className="absolute top-1/2 right-4 -translate-y-1/2 animate-spin text-neutral-400" aria-hidden="true" />
          )}
        </div>
        {lookup.status === "found" && <FieldDescription>Nome registado para este NIF. Não pode ser alterado.</FieldDescription>}
      </Field>
    </>
  );
}
