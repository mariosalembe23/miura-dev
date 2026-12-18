"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Cancel01Icon, CheckmarkSquare02Icon, File02Icon, Image01Icon, Loading03Icon } from "@hugeicons/core-free-icons";
import { td, th, tr } from "@/components/kit";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PickedFile } from "./drop";
import { extensionOf, type FolderAnalysis } from "./folder";
import { BATCH_KIND_LABEL, type BatchKind } from "./types";

const PREVIEW = 6;
/** Limite de linhas desenhadas: uma pasta pode ter milhares de ficheiros. */
const MAX_ROWS = 300;

type Props = {
  picks: PickedFile[];
  analysis: FolderAnalysis;
  batchKind: BatchKind | "";
  hashed: number;
  /** null enquanto a verificação decorre */
  duplicates: number | null;
  disabled: boolean;
  onRemove: (key: string) => void;
};

/** Ficheiros escolhidos para o envio, com o que foi ignorado e os duplicados. */
export function FileList({ picks, analysis, batchKind, hashed, duplicates, disabled, onRemove }: Props) {
  const [expanded, setExpanded] = useState(false);
  const total = analysis.accepted.length;
  const kinds = new Map(analysis.accepted.map((f) => [f.key, f.kind]));
  const unreadable = picks.filter((p) => p.unreadable).length;
  const untyped = batchKind === "compras" || batchKind === "vendas" ? 0 : analysis.byKind.sem_tipo;

  // Repetidos: qualquer ficheiro com um hash que já apareceu antes na lista.
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const p of picks) {
    if (!p.hash) continue;
    if (seen.has(p.hash)) repeated.add(p.key);
    else seen.add(p.hash);
  }

  // Primeiro os que precisam de atenção, para não ficarem escondidos numa pasta grande.
  const hasWarning = (p: PickedFile) => !!p.unreadable || !kinds.has(p.key) || repeated.has(p.key);
  const ordered = [...picks.filter(hasWarning), ...picks.filter((p) => !hasWarning(p))];
  const rows = ordered.slice(0, expanded ? MAX_ROWS : PREVIEW);

  function kindText(key: string) {
    const own = kinds.get(key);
    if (own) return BATCH_KIND_LABEL[own];
    return batchKind === "compras" || batchKind === "vendas" ? BATCH_KIND_LABEL[batchKind] : "Por identificar";
  }

  return (
    <div className="mt-4 animate-in overflow-hidden rounded-[12px] border border-neutral-200 duration-300 fade-in slide-in-from-top-1">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 bg-neutral-50 px-4 py-3 text-[14px] text-neutral-600">
        <span className="font-medium text-night">
          {total} {total === 1 ? "documento" : "documentos"} · {formatBytes(analysis.totalSize)}
        </span>
        {analysis.byKind.compras > 0 && <span>Compras {analysis.byKind.compras}</span>}
        {analysis.byKind.vendas > 0 && <span>Vendas {analysis.byKind.vendas}</span>}
        {untyped > 0 && <span>Tipo por identificar {untyped}</span>}
        {analysis.rejected.length > 0 && (
          <span className="flex items-center gap-1.5 text-amber-700">
            <HugeiconsIcon icon={Alert02Icon} size={16} />
            {analysis.rejected.length} {analysis.rejected.length === 1 ? "ignorado" : "ignorados"} (formato)
          </span>
        )}
        {unreadable > 0 && (
          <span className="flex items-center gap-1.5 text-amber-700">
            <HugeiconsIcon icon={Alert02Icon} size={16} />
            {unreadable} sem acesso
          </span>
        )}
        {total > 0 && (
          <span className="sm:ml-auto" role="status">
            {duplicates === null ? (
              <span className="flex items-center gap-1.5 text-night tabular-nums">
                <HugeiconsIcon icon={Loading03Icon} size={16} className="animate-spin" />A verificar duplicados {hashed}/{total}
              </span>
            ) : duplicates > 0 ? (
              <span className="flex items-center gap-1.5 text-amber-700">
                <HugeiconsIcon icon={Alert02Icon} size={16} />
                {duplicates} {duplicates === 1 ? "ficheiro duplicado" : "ficheiros duplicados"}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-emerald-700">
                <HugeiconsIcon icon={CheckmarkSquare02Icon} size={16} />
                Sem duplicados
              </span>
            )}
          </span>
        )}
      </div>

      <div className={cn("overflow-auto border-t border-neutral-200", expanded && "max-h-[420px]")}>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className={th}>Ficheiro</th>
              <th className={cn(th, "hidden w-40 sm:table-cell")}>Tipo</th>
              <th className={cn(th, "hidden w-28 text-right sm:table-cell")}>Tamanho</th>
              <th className={cn(th, "w-12")}>
                <span className="sr-only">Remover</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const ok = kinds.has(p.key);
              const dir = p.path.includes("/") ? p.path.slice(0, p.path.lastIndexOf("/")) : null;
              const warning = p.unreadable ? "Não foi possível ler o ficheiro" : !ok ? "Formato não aceite, não será enviado" : repeated.has(p.key) ? "Conteúdo igual a outro ficheiro da lista" : null;
              return (
                <tr key={p.key} className={tr}>
                  <td className={cn(td, "max-w-0")}>
                    <span className="flex items-center gap-3">
                      <HugeiconsIcon icon={extensionOf(p.file.name) === "pdf" || !ok ? File02Icon : Image01Icon} size={18} className="shrink-0 text-neutral-500" />
                      <span className="min-w-0">
                        <span className={cn("block truncate", ok ? "text-night" : "text-neutral-500")}>{p.file.name}</span>
                        {(warning ?? dir) && <span className={cn("block truncate text-[13px]", warning ? "text-amber-700" : "text-neutral-500")}>{warning ?? dir}</span>}
                      </span>
                    </span>
                  </td>
                  <td className={cn(td, "hidden text-neutral-600 sm:table-cell")}>{ok ? kindText(p.key) : "—"}</td>
                  <td className={cn(td, "hidden text-right text-neutral-600 tabular-nums sm:table-cell")}>{formatBytes(p.file.size)}</td>
                  <td className={cn(td, "px-2")}>
                    <button
                      type="button"
                      disabled={disabled}
                      aria-label={`Remover ${p.file.name}`}
                      onClick={() => onRemove(p.key)}
                      className="grid size-8 cursor-pointer place-items-center rounded-[8px] text-neutral-400 hover:bg-neutral-100 hover:text-night disabled:pointer-events-none disabled:opacity-50"
                    >
                      <HugeiconsIcon icon={Cancel01Icon} size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {picks.length > PREVIEW && (
        <div className="flex items-center gap-3 border-t border-neutral-200 px-4 py-2.5 text-[14px]">
          <button type="button" onClick={() => setExpanded((v) => !v)} className="cursor-pointer font-medium text-brand-700 hover:underline">
            {expanded ? "Mostrar menos" : `Mostrar todos (${picks.length})`}
          </button>
          {expanded && picks.length > MAX_ROWS && <span className="text-neutral-500">A mostrar os primeiros {MAX_ROWS}.</span>}
        </div>
      )}
    </div>
  );
}
