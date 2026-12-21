"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Building03Icon,
  Calendar03Icon,
  CheckmarkSquare02Icon,
  Clock01Icon,
  Coins01Icon,
  File02Icon,
  Folder01Icon,
  InboxIcon,
  Invoice01Icon,
  Layers01Icon,
  CancelSquareIcon,
} from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DotPill, EmptyRow, Group, Pagination, SearchField, Th, UnderlineTabs, td, th, tr, type TabItem } from "@/components/kit";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { docAmounts, docDate, uncertainFields, validationFor } from "@/features/dados/derive";
import { ReviewPill, ValidationPill } from "@/features/dados/ui";
import type { ReviewState } from "@/features/dados/types";
import { KIND_COLOR } from "@/features/lotes/status";
import { overallStatus, type ValidationStatus } from "@/lib/rules/validation";
import { formatDate, formatKz } from "@/lib/format";
import { GROUP_BY_LABEL, groupDocs, type GroupBy } from "@/features/documentos/grouping";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;
/** Linhas visíveis por grupo antes de "Mostrar mais" */
const GROUP_SIZE = 10;
type View = "todos" | ValidationStatus;

export function DocumentsTable() {
  const params = useSearchParams();
  const { docs, batches, empresa, ctxFor, duplicatesOf } = useEmpresaData();
  const { approveMany } = useStore();
  /** Documentos a aprovar em bloco (todos os filtros ou um grupo) */
  const [bulk, setBulk] = useState<{ ids: string[]; scope: string } | null>(null);
  const [groupBy, setGroupBy] = useState<GroupBy>(() => {
    const g = params.get("agrupar");
    return g && g in GROUP_BY_LABEL ? (g as GroupBy) : "nenhum";
  });
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [shown, setShown] = useState<Record<string, number>>({});
  const [view, setView] = useState<View>("todos");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [batch, setBatch] = useState(params.get("envio") ?? "todos");
  const [review, setReview] = useState<ReviewState | "todos">("todos");
  const [page, setPage] = useState(1);

  const rows = docs.map((d) => {
    const results = validationFor(d, ctxFor(d));
    return { d, status: overallStatus(results), amounts: docAmounts(d), date: docDate(d), uncertain: uncertainFields(d).length, batch: batches.find((b) => b.id === d.batchId) };
  });

  const q = query.trim().toLowerCase();
  const base = rows.filter(
    ({ d }) =>
      (batch === "todos" || d.batchId === batch) &&
      (review === "todos" || d.review === review) &&
      (!q || [d.fields.number.value, d.fields.issuerName.value, d.fields.issuerNif.value, d.fields.description.value].join(" ").toLowerCase().includes(q)),
  );
  const count = (v: View) => base.filter((r) => v === "todos" || r.status === v).length;
  const tabs: TabItem<View>[] = [
    { value: "todos", label: "Todos", icon: InboxIcon, count: count("todos") },
    { value: "conforme", label: "Conformes", icon: CheckmarkSquare02Icon, count: count("conforme") },
    { value: "requer_revisao", label: "Requer revisão", icon: Alert02Icon, count: count("requer_revisao") },
    { value: "nao_conforme", label: "Não conformes", icon: CancelSquareIcon, count: count("nao_conforme") },
  ];
  const filtered = base.filter((r) => view === "todos" || r.status === view);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const reset = () => setPage(1);
  type Row = (typeof rows)[number];
  const isApprovable = (r: Row) => r.status === "conforme" && r.d.review !== "aprovado" && duplicatesOf(r.d.id).length === 0;
  const approvable = base.filter(isApprovable);
  const groups =
    groupBy === "nenhum"
      ? []
      : groupDocs(filtered, groupBy, (r) => ({
          kind: r.d.kind,
          fileName: r.d.fileName,
          date: r.date,
          partyName: r.d.fields.issuerName.value,
          partyNif: r.d.fields.issuerNif.value,
          review: r.d.review,
          totalCents: r.amounts.total,
        }));

  function changeGroupBy(v: GroupBy) {
    setGroupBy(v);
    setCollapsed(new Set());
    setShown({});
    reset();
  }

  function toggle(key: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function bulkApprove() {
    if (!bulk) return;
    approveMany(bulk.ids);
    toast.success(`${bulk.ids.length} ${bulk.ids.length === 1 ? "documento aprovado" : "documentos aprovados"}`, { description: "Cada aprovação fica no histórico do documento." });
    setBulk(null);
  }

  const renderRow = ({ d, status, amounts, date, uncertain, batch: b }: Row) => (
    <tr key={d.id} className={cn(tr, "group")}>
      <td className={cn(td, "tabular-nums")}>{date ? formatDate(date) : <span className="text-red-600">Em falta</span>}</td>
      <td className={td}>
        <span className="font-medium">{d.fields.number.value ?? "—"}</span>
        <span className="ml-2 text-[13px] text-neutral-500">{d.fields.docType.value}</span>
        {duplicatesOf(d.id).length > 0 && <span className="block text-[13px] text-amber-700">Possível duplicado</span>}
      </td>
      <td className={cn(td, "max-w-[260px]")}>
        <span className="block truncate">{d.fields.issuerName.value ?? "—"}</span>
        <span className="block text-[13px] text-neutral-500 tabular-nums">{d.fields.issuerNif.value ?? <span className="text-red-600">NIF em falta</span>}</span>
      </td>
      <td className={td}>
        <DotPill color={KIND_COLOR[d.kind]}>{d.kind === "compras" ? "Compra" : "Venda"}</DotPill>
      </td>
      <td className={cn(td, "text-right tabular-nums")}>{amounts.total !== null ? formatKz(amounts.total) : "—"}</td>
      <td className={td}>
        <span className="flex items-center gap-2">
          <ValidationPill status={status} bare />
          {uncertain > 0 && <span className="text-[13px] text-amber-700" title="Campos incertos">{uncertain} incerto{uncertain > 1 ? "s" : ""}</span>}
        </span>
      </td>
      <td className={td}>
        <ReviewPill state={d.review} bare />
      </td>
      <td className={cn(td, "text-neutral-600 tabular-nums")}>{b?.code ?? "—"}</td>
      <td className={cn(td, "w-12 px-2")}>
        <Link
          href={`/revisao?doc=${d.id}`}
          aria-label={`Rever ${d.fields.number.value ?? "documento"}`}
          className="grid size-8 place-items-center rounded-[8px] text-neutral-400 transition-colors group-hover:text-night hover:bg-neutral-100"
        >
          <HugeiconsIcon icon={ArrowRight01Icon} size={17} />
        </Link>
      </td>
    </tr>
  );

  return (
    <div className="space-y-4">
      <UnderlineTabs label="Filtrar por validação" tabs={tabs} value={view} onChange={(v) => (setView(v), reset())} />
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <SearchField value={query} onChange={(v) => (setQuery(v), reset())} placeholder="Número, nome, NIF ou descrição…" className="xl:w-60" />
        <div className="flex flex-wrap gap-2">
          {approvable.length > 0 && (
            <Button variant="outline" className="h-10" onClick={() => setBulk({ ids: approvable.map((r) => r.d.id), scope: "dos filtros actuais" })}>
              Aprovar conformes ({approvable.length})
            </Button>
          )}
          <Select value={groupBy} onValueChange={(v) => changeGroupBy(v as GroupBy)}>
            <SelectTrigger aria-label="Agrupar por" className="h-10 w-52 text-[14px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="end">
              {(Object.keys(GROUP_BY_LABEL) as GroupBy[]).map((g) => (
                <SelectItem key={g} value={g}>
                  {GROUP_BY_LABEL[g]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={batch} onValueChange={(v) => (setBatch(v), reset())}>
            <SelectTrigger aria-label="Filtrar por envio" className="h-10 w-40 text-[14px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="end">
              <SelectItem value="todos">Todos os envios</SelectItem>
              {batches.map((b) => (
                <SelectItem key={b.id} value={b.id}>
                  {b.code}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={review} onValueChange={(v) => (setReview(v as ReviewState | "todos"), reset())}>
            <SelectTrigger aria-label="Filtrar por revisão" className="h-10 w-44 text-[14px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="end">
              <SelectItem value="todos">Qualquer revisão</SelectItem>
              <SelectItem value="pendente">Pendentes</SelectItem>
              <SelectItem value="revisto">Revistos</SelectItem>
              <SelectItem value="aprovado">Aprovados</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Group title="Documentos" icon={File02Icon} count={filtered.length} description={groupBy === "nenhum" ? empresa.name : `${empresa.name} · ${groups.length} ${groups.length === 1 ? "grupo" : "grupos"}`} bodyClassName="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] border-collapse">
            <thead>
              <tr>
                <Th icon={Calendar03Icon}>Data</Th>
                <Th icon={Invoice01Icon}>Documento</Th>
                <Th icon={Building03Icon}>Fornecedor / cliente</Th>
                <Th icon={Layers01Icon}>Tipo</Th>
                <Th icon={Coins01Icon} className="text-right">
                  Total
                </Th>
                <Th icon={CheckmarkSquare02Icon}>Validação</Th>
                <Th icon={Clock01Icon}>Revisão</Th>
                <Th icon={Folder01Icon}>Envio</Th>
                <th scope="col" className={cn(th, "w-12")}>
                  <span className="sr-only">Abrir</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <EmptyRow cols={9}>Nenhum documento corresponde aos filtros.</EmptyRow>
              ) : groupBy === "nenhum" ? (
                visible.map(renderRow)
              ) : (
                groups.map((g) => {
                  const open = !collapsed.has(g.key);
                  const limit = shown[g.key] ?? GROUP_SIZE;
                  const groupApprovable = g.rows.filter(isApprovable);
                  return (
                    <Fragment key={g.key}>
                      <tr className="border-t border-neutral-200 bg-neutral-50/60">
                        <td colSpan={9} className="h-12 px-2">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <button
                              type="button"
                              onClick={() => toggle(g.key)}
                              aria-expanded={open}
                              className="flex min-w-0 items-center gap-2 rounded-[8px] px-1.5 py-1 text-left hover:bg-neutral-100"
                            >
                              <HugeiconsIcon icon={open ? ArrowDown01Icon : ArrowRight01Icon} size={16} className="shrink-0 text-neutral-500" />
                              <span className="truncate text-[15px] font-medium text-night">{g.label}</span>
                              {g.hint && <span className="text-[13px] text-neutral-500 tabular-nums">{g.hint}</span>}
                              <span className="text-[13px] text-neutral-500 tabular-nums">
                                · {g.rows.length} {g.rows.length === 1 ? "documento" : "documentos"}
                              </span>
                            </button>
                            <span className="flex flex-wrap items-center gap-x-4 text-[13px] text-neutral-600 tabular-nums">
                              {g.totals.compras > 0 && <span>Compras {formatKz(g.totals.compras)}</span>}
                              {g.totals.vendas > 0 && <span>Vendas {formatKz(g.totals.vendas)}</span>}
                              {g.missingTotals > 0 && <span className="text-red-600">{g.missingTotals} sem total</span>}
                              <span className={g.pending > 0 ? "text-amber-700" : "text-green-700"}>{g.pending > 0 ? `${g.pending} por aprovar` : "Tudo aprovado"}</span>
                            </span>
                            {groupApprovable.length > 0 && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8"
                                onClick={() => setBulk({ ids: groupApprovable.map((r) => r.d.id), scope: `do grupo «${g.label}»` })}
                              >
                                Aprovar conformes ({groupApprovable.length})
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {open && g.rows.slice(0, limit).map(renderRow)}
                      {open && g.rows.length > limit && (
                        <tr className="border-t border-neutral-100">
                          <td colSpan={9} className="h-11 px-3.5">
                            <button
                              type="button"
                              onClick={() => setShown((prev) => ({ ...prev, [g.key]: limit + GROUP_SIZE * 5 }))}
                              className="text-[14px] font-medium text-indigo-600 hover:underline"
                            >
                              Mostrar mais {Math.min(g.rows.length - limit, GROUP_SIZE * 5)}
                              {g.rows.length - limit > GROUP_SIZE * 5 && <span className="font-normal text-neutral-500"> (faltam {g.rows.length - limit})</span>}
                            </button>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {groupBy === "nenhum" && <Pagination page={current} pages={pages} total={filtered.length} pageSize={PAGE_SIZE} onPage={setPage} />}
      </Group>

      <Dialog open={bulk !== null} onOpenChange={(o) => !o && setBulk(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[18px]">Aprovar {bulk?.ids.length} documentos conformes?</DialogTitle>
            <DialogDescription className="text-[15px]">
              Só entram os documentos conformes ainda por aprovar {bulk?.scope}, sem possíveis duplicados. Os que requerem revisão ficam de fora. Pode reabrir
              qualquer um depois.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulk(null)}>
              Cancelar
            </Button>
            <Button onClick={bulkApprove}>Aprovar {bulk?.ids.length}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
