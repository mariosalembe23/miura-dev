/** Derivações puras sobre os dados (lançamento, validação, situação fiscal). */
import { buildEntry, type EntryLine } from "@/lib/rules/entries";
import { parseKz } from "@/lib/rules/money";
import { parseDatePt } from "@/lib/rules/normalize";
import { overallStatus, validateDocument, type ValidationResult, type ValidationStatus } from "@/lib/rules/validation";
import type { Period } from "@/lib/rules/period";
import type { Empresa, IvaRegime } from "@/features/empresas/data";
import type { Account, Doc, FieldKey, ReviewState } from "./types";

export const FIELD_LABEL: Record<FieldKey, string> = {
  docType: "Tipo de documento",
  number: "Número",
  issuerName: "Nome",
  issuerNif: "NIF",
  date: "Data de emissão",
  operationDate: "Data da operação",
  description: "Descrição",
  base: "Valor sem IVA",
  rate: "Taxa de IVA",
  vat: "Valor do IVA",
  total: "Total",
  currency: "Moeda",
};

export const REVIEW_LABEL: Record<ReviewState, string> = { pendente: "Pendente", revisto: "Revisto", aprovado: "Aprovado" };
export const VALIDATION_LABEL: Record<ValidationStatus, string> = {
  conforme: "Conforme",
  requer_revisao: "Requer revisão",
  nao_conforme: "Não conforme",
};

/** Contraparte: fornecedor (compras) ou cliente (vendas). */
export const partyLabel = (d: Doc) => (d.kind === "compras" ? "Fornecedor" : "Cliente");

export function docDate(d: Doc): string | null {
  return parseDatePt(d.fields.date.value);
}

export function docAmounts(d: Doc) {
  return {
    base: parseKz(d.fields.base.value),
    vat: parseKz(d.fields.vat.value),
    total: parseKz(d.fields.total.value),
  };
}

/** Regimes em que a empresa não deduz o IVA suportado (o IVA integra o custo). */
export function vatDeductible(regime: IvaRegime): boolean {
  return regime !== "nao_sujeicao";
}

/** Lançamento proposto. `ivaRegime` é o regime em vigor na data do documento. */
export function entryFor(d: Doc, ivaRegime?: IvaRegime): EntryLine[] {
  const { base, vat } = docAmounts(d);
  if (base === null) return [];
  return buildEntry(d.kind, { journal: d.journal, mainAccount: d.mainAccount, vatAccount: d.vatAccount, partyAccount: d.partyAccount }, base, vat ?? 0, {
    vatDeductible: ivaRegime ? vatDeductible(ivaRegime) : true,
  });
}

export type DocContext = {
  empresa: Empresa;
  accounts: Account[];
  /** Período do envio: o confirmado ou, até lá, o sugerido pelas datas. `null` = por determinar */
  period: Period | null;
  /** Regime do IVA em vigor na data do documento */
  ivaRegime: IvaRegime;
};

export function validationFor(d: Doc, ctx: DocContext): ValidationResult[] {
  const codes = new Set(ctx.accounts.filter((a) => a.movement && !a.inactive).map((a) => a.code));
  const f = d.fields;
  return validateDocument({
    kind: d.kind,
    docType: f.docType.value,
    number: f.number.value,
    issuerName: f.issuerName.value,
    issuerNif: f.issuerNif.value,
    date: parseDatePt(f.date.value),
    description: f.description.value,
    base: f.base.value,
    rate: f.rate.value,
    vat: f.vat.value,
    total: f.total.value,
    period: ctx.period,
    ivaRegime: ctx.ivaRegime,
    entry: entryFor(d, ctx.ivaRegime),
    accountExists: (c) => codes.has(c),
  });
}

export function statusFor(d: Doc, ctx: DocContext): ValidationStatus {
  return overallStatus(validationFor(d, ctx));
}

/** Situação fiscal resumida para o mapa (IVA dedutível / custo aceite). */
export function fiscalSituation(results: ValidationResult[]): string {
  const bad = (code: string) => results.some((r) => r.code === code && r.status !== "conforme");
  if (results.some((r) => r.status === "nao_conforme")) return "Não reconhecível";
  const parts = [];
  if (bad("I04")) parts.push("IVA não dedutível?");
  if (bad("II01")) parts.push("custo não aceite?");
  return parts.length ? parts.join(" · ") : "Regular";
}

/** Campos com dúvida: confiança baixa ou em falta (excepto opcionais). */
export const OPTIONAL_FIELDS: FieldKey[] = ["operationDate"];
export const CONFIDENCE_LOW = 0.85;

export function uncertainFields(d: Doc): FieldKey[] {
  return (Object.keys(d.fields) as FieldKey[]).filter((k) => {
    if (OPTIONAL_FIELDS.includes(k)) return false;
    const f = d.fields[k];
    return f.origin === "ia" && (f.value === null || f.confidence < CONFIDENCE_LOW);
  });
}

export function accountLabel(accounts: Account[], code: string): string {
  const a = accounts.find((x) => x.code === code);
  return a ? `${a.code} ${a.name}` : `${code} (não existe no plano)`;
}
