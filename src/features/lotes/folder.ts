import type { DocumentKind } from "./types";

/** Formatos aceites para documentos (CLAUDE.md §3.2). */
export const DOCUMENT_EXTENSIONS = ["pdf", "jpg", "jpeg", "png"] as const;
/** Formatos aceites para o balancete. */
export const BALANCETE_EXTENSIONS = ["xlsx", "xls", "csv", "pdf"] as const;

export type SelectedFile = { name: string; path: string; size: number };

export type FolderAnalysis = {
  rootName: string | null;
  accepted: Array<SelectedFile & { kind: DocumentKind | null }>;
  rejected: SelectedFile[];
  byKind: Record<DocumentKind | "sem_tipo", number>;
  totalSize: number;
};

export function extensionOf(name: string): string {
  const i = name.lastIndexOf(".");
  return i === -1 ? "" : name.slice(i + 1).toLowerCase();
}

function isHidden(path: string): boolean {
  return path.split("/").some((seg) => seg.startsWith("."));
}

/**
 * Infere o tipo (compras/vendas) pela estrutura empresa / ano / tipo.
 * Procura um segmento do caminho que comece por "compra" ou "venda".
 */
export function kindFromPath(path: string): DocumentKind | null {
  const segments = path.toLowerCase().split("/").slice(0, -1);
  for (let i = segments.length - 1; i >= 0; i--) {
    const seg = segments[i].normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (seg.startsWith("compra")) return "compras";
    if (seg.startsWith("venda")) return "vendas";
  }
  return null;
}

/** Função pura: classifica os ficheiros de uma pasta seleccionada. */
export function analyzeFolder(files: SelectedFile[]): FolderAnalysis {
  const result: FolderAnalysis = {
    rootName: null,
    accepted: [],
    rejected: [],
    byKind: { compras: 0, vendas: 0, sem_tipo: 0 },
    totalSize: 0,
  };

  for (const file of files) {
    if (result.rootName === null && file.path.includes("/")) {
      result.rootName = file.path.split("/")[0];
    }
    if (isHidden(file.path)) continue;

    const ext = extensionOf(file.name);
    if (!(DOCUMENT_EXTENSIONS as readonly string[]).includes(ext)) {
      result.rejected.push(file);
      continue;
    }
    const kind = kindFromPath(file.path);
    result.accepted.push({ ...file, kind });
    result.byKind[kind ?? "sem_tipo"] += 1;
    result.totalSize += file.size;
  }
  return result;
}

/** Conta ficheiros repetidos a partir dos hashes SHA-256 (CLAUDE.md §3.2). */
export function countDuplicates(hashes: string[]): number {
  const seen = new Set<string>();
  let duplicates = 0;
  for (const h of hashes) {
    if (seen.has(h)) duplicates += 1;
    else seen.add(h);
  }
  return duplicates;
}
