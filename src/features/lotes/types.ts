export type DocumentKind = "compras" | "vendas";
/** Deduzido da estrutura da pasta (ou, no worker, do NIF); nunca perguntado ao contabilista. */
export type BatchKind = DocumentKind | "misto" | "por_identificar";

export type BatchStatus = "em_fila" | "a_processar" | "em_revisao" | "concluido" | "erro";

export type Batch = {
  id: string;
  code: string;
  empresaId: string;
  kind: BatchKind;
  /**
   * Período confirmado pelo contabilista (ISO aaaa-mm-dd). Ausente enquanto não confirmar:
   * nesse caso usa-se o período sugerido a partir das datas dos documentos.
   */
  periodStart?: string;
  periodEnd?: string;
  submittedAt: string;
  documentCount: number;
  status: BatchStatus;
  /** 0–100, só relevante em `a_processar` */
  progress?: number;
};

export const BATCH_KIND_LABEL: Record<BatchKind, string> = {
  compras: "Compras",
  vendas: "Vendas",
  misto: "Compras e vendas",
  por_identificar: "Por identificar",
};

export const BATCH_STATUS_LABEL: Record<BatchStatus, string> = {
  em_fila: "Em fila",
  a_processar: "A processar",
  em_revisao: "Revisão necessária",
  concluido: "Concluído",
  erro: "Erro",
};

/** Etapas do pipeline (CLAUDE.md §6). */
export const PIPELINE_STEPS = [
  { key: "separar", label: "Separação" },
  { key: "extraccao", label: "Leitura IA" },
  { key: "normalizacao", label: "Normalização" },
  { key: "validacao", label: "Validação" },
  { key: "classificacao", label: "Classificação" },
  { key: "activos", label: "Meios fixos" },
] as const;

/** Índice da etapa em curso para um progresso 0–100. */
export function pipelineStep(progress: number): number {
  const size = 100 / PIPELINE_STEPS.length;
  return Math.min(PIPELINE_STEPS.length - 1, Math.max(0, Math.floor(progress / size)));
}
