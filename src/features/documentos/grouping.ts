/** Agrupamento da lista de documentos. Só organiza o que já foi lido: não altera nada nem cria grupos à mão. */
import type { DocumentKind } from "@/features/lotes/types";
import type { ReviewState } from "@/features/dados/types";

export type GroupBy = "nenhum" | "mes" | "tipo" | "pasta" | "entidade" | "revisao";

export const GROUP_BY_LABEL: Record<GroupBy, string> = {
  nenhum: "Sem agrupar",
  mes: "Agrupar por mês",
  tipo: "Agrupar por tipo",
  pasta: "Agrupar por subpasta",
  entidade: "Agrupar por entidade",
  revisao: "Agrupar por revisão",
};

/** O mínimo de cada documento que o agrupamento precisa (já derivado e normalizado). */
export type GroupInput = {
  kind: DocumentKind;
  fileName: string;
  /** ISO aaaa-mm-dd, ou null se a data está em falta */
  date: string | null;
  partyName: string | null;
  partyNif: string | null;
  review: ReviewState;
  /** Total em cêntimos, ou null se não foi lido */
  totalCents: number | null;
};

export type DocGroup<T> = {
  key: string;
  label: string;
  /** Texto secundário (ex.: NIF) */
  hint?: string;
  rows: T[];
  /** Somas em cêntimos, separadas: somar compras com vendas não tem significado */
  totals: Record<DocumentKind, number>;
  /** Documentos sem total lido (ficam fora da soma, nada é suposto) */
  missingTotals: number;
  pending: number;
};

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const REVIEW_ORDER: ReviewState[] = ["pendente", "revisto", "aprovado"];
const REVIEW_LABEL: Record<ReviewState, string> = { pendente: "Pendentes", revisto: "Revistos", aprovado: "Aprovados" };
const KIND_LABEL: Record<DocumentKind, string> = { compras: "Compras", vendas: "Vendas" };

/** Pasta onde o ficheiro estava, sem o nome do ficheiro ("compras/novembro"). */
export function folderOf(fileName: string): string {
  const i = fileName.lastIndexOf("/");
  return i > 0 ? fileName.slice(0, i) : "";
}

type KeyInfo = { key: string; label: string; hint?: string; order: string };

function keyFor(by: Exclude<GroupBy, "nenhum">, d: GroupInput): KeyInfo {
  switch (by) {
    case "mes": {
      if (!d.date) return { key: "sem-data", label: "Data em falta", order: "2" };
      const [y, m] = d.date.split("-");
      // Mais recente primeiro; "Data em falta" no fim
      return { key: `${y}-${m}`, label: `${MONTHS[Number(m) - 1]} ${y}`, order: `1-${9999 - Number(y)}-${String(12 - Number(m)).padStart(2, "0")}` };
    }
    case "tipo":
      return { key: d.kind, label: KIND_LABEL[d.kind], order: d.kind };
    case "pasta": {
      const folder = folderOf(d.fileName);
      return folder ? { key: folder, label: folder, order: `0-${folder}` } : { key: "raiz", label: "Sem subpasta", order: "1" };
    }
    case "entidade": {
      if (d.partyNif) return { key: `nif-${d.partyNif}`, label: d.partyName ?? "Nome em falta", hint: `NIF ${d.partyNif}`, order: `0-${(d.partyName ?? "").toLowerCase()}` };
      if (d.partyName) return { key: `nome-${d.partyName.toLowerCase()}`, label: d.partyName, hint: "NIF em falta", order: `0-${d.partyName.toLowerCase()}` };
      return { key: "sem-entidade", label: "Fornecedor / cliente em falta", order: "1" };
    }
    case "revisao":
      return { key: d.review, label: REVIEW_LABEL[d.review], order: String(REVIEW_ORDER.indexOf(d.review)) };
  }
}

/** Agrupa as linhas pelo critério escolhido, mantendo a ordem das linhas dentro de cada grupo. */
export function groupDocs<T>(rows: T[], by: Exclude<GroupBy, "nenhum">, pick: (row: T) => GroupInput): DocGroup<T>[] {
  const map = new Map<string, DocGroup<T> & { order: string }>();
  for (const row of rows) {
    const d = pick(row);
    const k = keyFor(by, d);
    let g = map.get(k.key);
    if (!g) {
      g = { key: k.key, label: k.label, hint: k.hint, order: k.order, rows: [], totals: { compras: 0, vendas: 0 }, missingTotals: 0, pending: 0 };
      map.set(k.key, g);
    }
    g.rows.push(row);
    if (d.totalCents === null) g.missingTotals += 1;
    else g.totals[d.kind] += d.totalCents;
    if (d.review !== "aprovado") g.pending += 1;
  }
  return [...map.values()]
    .sort((a, b) => a.order.localeCompare(b.order, "pt") || a.label.localeCompare(b.label, "pt"))
    .map((g) => ({ key: g.key, label: g.label, hint: g.hint, rows: g.rows, totals: g.totals, missingTotals: g.missingTotals, pending: g.pending }));
}
