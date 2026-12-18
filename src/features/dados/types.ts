/** Tipos de domínio partilhados pelos ecrãs (espelham o modelo de dados do CLAUDE.md §7). */
import type { AccountNature } from "@/lib/rules/balancete";
import type { DocumentKind } from "@/features/lotes/types";

export type FieldKey =
  | "docType"
  | "number"
  | "issuerName"
  | "issuerNif"
  | "date"
  | "operationDate"
  | "description"
  | "base"
  | "rate"
  | "vat"
  | "total"
  | "currency";

export type ExtractedField = {
  /** Valor lido pela IA (nunca muda; `null` = em falta no documento) */
  ai: string | null;
  /** Valor actual (o do contabilista, se corrigiu) */
  value: string | null;
  /** 0–1 */
  confidence: number;
  origin: "ia" | "manual";
};

export type ReviewState = "pendente" | "revisto" | "aprovado";

export type AssetSuggestion = {
  reason: string;
  category: string;
  account: string;
  usefulLifeYears: number;
  /** null = por decidir; após aprovação do documento o contabilista decide */
  decision: null | "aceite" | "rejeitado";
};

export type Doc = {
  id: string;
  empresaId: string;
  batchId: string;
  kind: DocumentKind;
  fileName: string;
  page: number;
  pages: number;
  fields: Record<FieldKey, ExtractedField>;
  /** Classificação sugerida (e eventualmente corrigida): diário e tipo de documento do Primavera */
  journal: string;
  /** Código do tipo de documento (3 dígitos); `null` = ainda não definido para este diário */
  journalDoc: string | null;
  mainAccount: string;
  vatAccount: string;
  partyAccount: string;
  justification: string;
  /** Subconta que a IA sugere criar (opcional) */
  newSubaccount?: { parent: string; name: string };
  asset?: AssetSuggestion;
  review: ReviewState;
  reviewedBy?: string;
  approvedBy?: string;
  approvedAt?: string;
};

export type Account = {
  code: string;
  name: string;
  nature: AccountNature;
  /** Conta de movimento (aceita lançamentos) ou de razão/agregadora */
  movement: boolean;
  custom?: boolean;
  /** Desactivada: deixa de aceitar lançamentos novos, mas fica no plano e no histórico */
  inactive?: boolean;
};

/** Tipo de documento contabilístico do Primavera (ex.: 212 Caixa AKZ - Recebimentos). */
export type JournalDocument = { code: string; name: string; inactive?: boolean };

/** Diário do Primavera, com os tipos de documento que lhe pertencem. */
export type Journal = { code: string; name: string; note: string; documents: JournalDocument[] };

/** Documento revisto ou aprovado com um regime que entretanto mudou (alteração com efeito no passado). */
export type RegimeFlag = { docId: string; changeId: string; from: string };

export type HistoryEntry = {
  id: string;
  entity: "documento" | "lancamento" | "activo" | "balancete" | "plano_contas" | "diario" | "empresa" | "envio";
  entityId: string;
  /** Texto curto: o que mudou */
  field: string;
  before: string | null;
  after: string | null;
  user: string;
  /** ISO com hora */
  at: string;
};

export type AssetState = "em_utilizacao" | "abatido" | "vendido";

export type Asset = {
  id: string;
  empresaId: string;
  code: string;
  name: string;
  acquisitionDate: string;
  supplier: string;
  invoice: string;
  docId?: string;
  costCents: number;
  account: string;
  usefulLifeYears: number;
  method: "quotas_constantes";
  location: string;
  state: AssetState;
};

/** Um balancete por empresa e data de referência (dia anterior ao início do período). */
export type BalanceteState = {
  empresaId: string;
  fileName: string;
  referenceDate: string;
  /** Ficheiro recebido mas ainda não lido: `lines` está vazio e nada pode ser validado */
  awaitingRead?: boolean;
  lines: { account: string; name: string; debitCents: number; creditCents: number }[];
  /** Anomalias que o contabilista já analisou (por conta+regra) */
  acknowledged: string[];
  confirmedBy?: string;
  confirmedAt?: string;
};

export type ExportMap = "receitas" | "despesas" | "receitas_despesas" | "meios_fixos" | "lancamentos" | "fornecedores" | "clientes" | "balancete";

export const EXPORT_MAP_LABEL: Record<ExportMap, string> = {
  receitas: "Mapa de receitas",
  despesas: "Mapa de despesas",
  receitas_despesas: "Receitas e despesas",
  meios_fixos: "Mapa de imobilizados",
  lancamentos: "Mapa de lançamento",
  fornecedores: "Mapa de fornecedores",
  clientes: "Mapa de clientes",
  balancete: "Balancete processado",
};

/** Alteração do enquadramento fiscal, com data de efeito. Só inserção. */
export type RegimeChange = {
  id: string;
  empresaId: string;
  ivaRegime: "geral" | "transitorio" | "nao_sujeicao";
  iiRegime: "geral" | "simplificado";
  /** ISO aaaa-mm-dd: a partir de quando se aplica */
  from: string;
  note: string;
  user: string;
  at: string;
};

export type ExportRecord = {
  id: string;
  empresaId: string;
  map: ExportMap;
  fileName: string;
  rows: number;
  filters: string;
  user: string;
  at: string;
};
