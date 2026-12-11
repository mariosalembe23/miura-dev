import type { Batch } from "./types";

// Dados de exemplo até à ligação ao Supabase.
export const SAMPLE_BATCHES: Batch[] = [
  { id: "b-14", code: "ENV-2026-0014", empresaId: "emp-1", kind: "compras", periodStart: "2026-11-01", periodEnd: "2026-11-30", submittedAt: "2026-12-07", documentCount: 142, status: "a_processar", progress: 64 },
  { id: "b-13", code: "ENV-2026-0013", empresaId: "emp-1", kind: "compras", periodStart: "2026-11-01", periodEnd: "2026-11-30", submittedAt: "2026-12-05", documentCount: 16, status: "em_revisao" },
  { id: "b-12", code: "ENV-2026-0012", empresaId: "emp-1", kind: "vendas", periodStart: "2026-11-01", periodEnd: "2026-11-30", submittedAt: "2026-12-04", documentCount: 5, status: "em_revisao" },
  { id: "b-11", code: "ENV-2026-0011", empresaId: "emp-1", kind: "compras", periodStart: "2026-10-01", periodEnd: "2026-10-31", submittedAt: "2026-11-06", documentCount: 158, status: "concluido" },
  { id: "b-10", code: "ENV-2026-0010", empresaId: "emp-1", kind: "vendas", periodStart: "2026-10-01", periodEnd: "2026-10-31", submittedAt: "2026-11-05", documentCount: 2, status: "erro" },
  { id: "b-09", code: "ENV-2026-0009", empresaId: "emp-2", kind: "misto", periodStart: "2026-11-01", periodEnd: "2026-11-30", submittedAt: "2026-12-03", documentCount: 2, status: "em_revisao" },
  { id: "b-08", code: "ENV-2026-0008", empresaId: "emp-2", kind: "compras", periodStart: "2026-10-01", periodEnd: "2026-10-31", submittedAt: "2026-11-04", documentCount: 71, status: "concluido" },
  { id: "b-07", code: "ENV-2026-0007", empresaId: "emp-3", kind: "compras", periodStart: "2026-11-01", periodEnd: "2026-11-30", submittedAt: "2026-12-06", documentCount: 39, status: "em_fila" },
];
