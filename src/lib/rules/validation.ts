/**
 * Validação determinística de um documento (CLAUDE.md §3.5).
 * Três questões independentes: validade formal, dedutibilidade do IVA e aceitação do custo
 * para o Imposto Industrial. Cada resultado guarda a regra, o motivo e a fonte.
 *
 * ATENÇÃO: as fontes legais estão marcadas "a confirmar" — confirmar artigos e taxas
 * nas fontes oficiais (AGT, Diário da República) antes do piloto.
 */
import { TOLERANCE_CENTS, formatCents, ivaFromBase, parseKz, parseRate } from "./money";
import { isBalanced, type EntryLine } from "./entries";

export type ValidationType = "formal" | "iva" | "imposto_industrial" | "classificacao";
export type ValidationStatus = "conforme" | "requer_revisao" | "nao_conforme";

export type ValidationResult = {
  code: string;
  rule: string;
  type: ValidationType;
  status: ValidationStatus;
  reason: string;
  source: string;
};

export type DocumentInput = {
  kind: "compras" | "vendas";
  docType: string | null;
  number: string | null;
  issuerName: string | null;
  issuerNif: string | null;
  date: string | null; // ISO aaaa-mm-dd
  description: string | null;
  base: string | null;
  rate: string | null;
  vat: string | null;
  total: string | null;
  /** Período do envio; `null` quando ainda não há datas para o sugerir */
  period: { start: string; end: string } | null;
  ivaRegime: "geral" | "transitorio" | "nao_sujeicao";
  entry: EntryLine[];
  accountExists: (code: string) => boolean;
};

export const FISCAL_DOC_TYPES = ["FT", "FR", "NC", "ND", "RC"] as const;
/** Taxas de IVA consideradas válidas (a confirmar no Código do IVA em vigor). */
export const VALID_VAT_RATES = [14, 7, 5, 0];

const SRC_INTERNAL = "Regra interna MIURA · v0.1 · 2026-12";
const SRC_IVA = "Código do IVA (artigo a confirmar) · v0.1 · 2026-12";
const SRC_II = "Código do Imposto Industrial (artigo a confirmar) · v0.1 · 2026-12";

/** NIF de pessoa colectiva (10 dígitos) ou de pessoa singular (formato do BI, 14 caracteres). */
export function isValidNif(nif: string): boolean {
  const n = nif.replace(/\s/g, "").toUpperCase();
  return /^\d{10}$/.test(n) || /^\d{9}[A-Z]{2}\d{3}$/.test(n);
}

const kz = (c: number) => `${formatCents(c)} Kz`;

export function validateDocument(d: DocumentInput): ValidationResult[] {
  const r: ValidationResult[] = [];
  const add = (code: string, rule: string, type: ValidationType, status: ValidationStatus, reason: string, source = SRC_INTERNAL) =>
    r.push({ code, rule, type, status, reason, source });

  // Nas compras a contraparte é o emitente (fornecedor); nas vendas é o cliente.
  const party = d.kind === "compras" ? "emitente" : "cliente";

  /* ---------- Validade formal ---------- */
  const docType = d.docType?.trim().toUpperCase() ?? null;
  if (!docType) add("F01", "Tipo de documento", "formal", "requer_revisao", "Tipo de documento em falta.");
  else if (!(FISCAL_DOC_TYPES as readonly string[]).includes(docType))
    add("F01", "Tipo de documento", "formal", "nao_conforme", `"${d.docType}" não é um documento fiscal (ex.: proforma, orçamento).`);
  else add("F01", "Tipo de documento", "formal", "conforme", `Documento fiscal do tipo ${docType}.`);

  if (!d.issuerName?.trim()) add("F02", `Identificação do ${party}`, "formal", "requer_revisao", `Nome do ${party} em falta no documento.`);
  else add("F02", `Identificação do ${party}`, "formal", "conforme", `${party === "emitente" ? "Emitente" : "Cliente"} identificado.`);

  if (!d.issuerNif?.trim()) add("F03", `NIF do ${party}`, "formal", "requer_revisao", `NIF do ${party} em falta.`);
  else if (!isValidNif(d.issuerNif)) add("F03", `NIF do ${party}`, "formal", "requer_revisao", `NIF "${d.issuerNif}" com formato inválido.`);
  else add("F03", `NIF do ${party}`, "formal", "conforme", "NIF com formato válido.");

  if (!d.number?.trim()) add("F04", "Numeração", "formal", "requer_revisao", "Número do documento em falta.");
  else add("F04", "Numeração", "formal", "conforme", `Número ${d.number}.`);

  if (!d.date || !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) add("F05", "Data de emissão", "formal", "requer_revisao", "Data de emissão em falta ou ilegível.");
  else if (!d.period) add("F05", "Data de emissão", "formal", "conforme", "Data legível; período do envio ainda por determinar.");
  else if (d.date < d.period.start || d.date > d.period.end)
    add("F05", "Data de emissão", "formal", "requer_revisao", "Data fora do período a processar.");
  else add("F05", "Data de emissão", "formal", "conforme", "Data dentro do período.");

  if (!d.description?.trim()) add("F06", "Descrição dos bens/serviços", "formal", "requer_revisao", "Descrição em falta.");
  else add("F06", "Descrição dos bens/serviços", "formal", "conforme", "Descrição presente.");

  const total = parseKz(d.total);
  if (total === null) add("F07", "Valor total", "formal", "nao_conforme", "Sem valor total não é possível reconhecer o documento.");
  else add("F07", "Valor total", "formal", "conforme", `Total de ${kz(total)}.`);

  /* ---------- IVA ---------- */
  const base = parseKz(d.base);
  const vat = parseKz(d.vat);
  const rate = parseRate(d.rate);

  if (rate === null) add("I01", "Taxa de IVA", "iva", "requer_revisao", "Taxa de IVA em falta.", SRC_IVA);
  else if (!VALID_VAT_RATES.includes(rate)) add("I01", "Taxa de IVA", "iva", "requer_revisao", `Taxa de ${rate}% não prevista.`, SRC_IVA);
  else add("I01", "Taxa de IVA", "iva", "conforme", `Taxa de ${rate}%.`, SRC_IVA);

  if (base !== null && rate !== null && vat !== null) {
    const expected = ivaFromBase(base, rate);
    if (Math.abs(expected - vat) > TOLERANCE_CENTS)
      add("I02", "Cálculo do IVA", "iva", "requer_revisao", `IVA lido ${kz(vat)}, calculado ${kz(expected)} (${rate}% × ${kz(base)}).`, SRC_IVA);
    else add("I02", "Cálculo do IVA", "iva", "conforme", `${rate}% × ${kz(base)} = ${kz(expected)}.`, SRC_IVA);
  } else add("I02", "Cálculo do IVA", "iva", "requer_revisao", "Faltam valores para verificar o cálculo do IVA.", SRC_IVA);

  if (base !== null && vat !== null && total !== null) {
    if (Math.abs(base + vat - total) > TOLERANCE_CENTS)
      add("I03", "Coerência do total", "iva", "requer_revisao", `Base + IVA = ${kz(base + vat)}, mas o total lido é ${kz(total)}.`);
    else add("I03", "Coerência do total", "iva", "conforme", "Base + IVA = total.");
  }

  if (d.kind === "compras") {
    if (d.ivaRegime === "nao_sujeicao") add("I04", "Dedutibilidade do IVA", "iva", "conforme", "Empresa sem direito à dedução: o IVA integra o custo.", SRC_IVA);
    else if (docType === "RC") add("I04", "Dedutibilidade do IVA", "iva", "requer_revisao", "Recibo não confere, por si, direito à dedução do IVA.", SRC_IVA);
    else if (!d.issuerNif || !isValidNif(d.issuerNif)) add("I04", "Dedutibilidade do IVA", "iva", "requer_revisao", "Sem NIF válido do emitente, o IVA pode não ser dedutível.", SRC_IVA);
    else add("I04", "Dedutibilidade do IVA", "iva", "conforme", "IVA potencialmente dedutível (verificar o regime da empresa).", SRC_IVA);
  }

  /* ---------- Imposto Industrial ---------- */
  if (d.kind === "compras") {
    if (!d.issuerNif || !isValidNif(d.issuerNif))
      add("II01", "Aceitação do custo", "imposto_industrial", "requer_revisao", "Custo pode não ser aceite: documento sem NIF válido do emitente.", SRC_II);
    else if (!d.description?.trim())
      add("II01", "Aceitação do custo", "imposto_industrial", "requer_revisao", "Sem descrição não é possível avaliar a indispensabilidade do custo.", SRC_II);
    else add("II01", "Aceitação do custo", "imposto_industrial", "conforme", "Custo documentado com emitente identificado.", SRC_II);
  } else {
    add("II01", "Reconhecimento do proveito", "imposto_industrial", "conforme", "Proveito documentado.", SRC_II);
  }

  /* ---------- Classificação ---------- */
  const missing = [...new Set(d.entry.map((l) => l.account))].filter((a) => !d.accountExists(a));
  if (missing.length) add("C01", "Contas no plano", "classificacao", "requer_revisao", `Conta ${missing.join(", ")} não existe no plano de contas da empresa.`);
  else add("C01", "Contas no plano", "classificacao", "conforme", "Todas as contas existem no plano.");

  if (!isBalanced(d.entry)) add("C02", "Lançamento equilibrado", "classificacao", "requer_revisao", "Débito e crédito não coincidem.");
  else add("C02", "Lançamento equilibrado", "classificacao", "conforme", "Débito = crédito.");

  return r;
}

/** Estado global: o pior resultado ganha. */
export function overallStatus(results: ValidationResult[]): ValidationStatus {
  if (results.some((x) => x.status === "nao_conforme")) return "nao_conforme";
  if (results.some((x) => x.status === "requer_revisao")) return "requer_revisao";
  return "conforme";
}
