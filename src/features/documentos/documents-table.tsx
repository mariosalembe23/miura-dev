"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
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
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;
type View = "todos" | ValidationStatus;

export function DocumentsTable() {
  const params = useSearchParams();
  const { docs, batches, empresa, ctxFor, duplicatesOf } = useEmpresaData();
  const { approveMany } = useStore();
  const [confirmBulk, setConfirmBulk] = useState(false);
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
  const approvable = base.filter((r) => r.status === "conforme" && r.d.review !== "aprovado" && duplicatesOf(r.d.id).length === 0);

  function bulkApprove() {
    approveMany(approvable.map((r) => r.d.id));
    toast.success(`${approvable.length} ${approvable.length === 1 ? "documento aprovado" : "documentos aprovados"}`, { description: "Cada aprovação fica no histórico do documento." });
    setConfirmBulk(false);
  }

  return (
    <div className="space-y-4">
      <UnderlineTabs label="Filtrar por validação" tabs={tabs} value={view} onChange={(v) => (setView(v), reset())} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchField value={query} onChange={(v) => (setQuery(v), reset())} placeholder="Número, nome, NIF ou descrição…" className="sm:w-96" />
        <div className="flex flex-wrap gap-2">
          {approvable.length > 0 && (
            <Button variant="outline" className="h-10" onClick={() => setConfirmBulk(true)}>
              Aprovar conformes ({approvable.length})
            </Button>
          )}
          <Select value={batch} onValueChange={(v) => (setBatch(v), reset())}>
            <SelectTrigger aria-label="Filtrar por envio" className="h-10 w-48 text-[14px]">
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

      <Group title="Documentos" icon={File02Icon} count={filtered.length} description={empresa.name} bodyClassName="overflow-hidden">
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
              {visible.length === 0 ? (
                <EmptyRow cols={9}>Nenhum documento corresponde aos filtros.</EmptyRow>
              ) : (
                visible.map(({ d, status, amounts, date, uncertain, batch: b }) => (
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
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={current} pages={pages} total={filtered.length} pageSize={PAGE_SIZE} onPage={setPage} />
      </Group>

      <Dialog open={confirmBulk} onOpenChange={setConfirmBulk}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[18px]">Aprovar {approvable.length} documentos conformes?</DialogTitle>
            <DialogDescription className="text-[15px]">
              Só entram os documentos conformes ainda por aprovar, dos filtros actuais, sem possíveis duplicados. Os que requerem revisão ficam de fora. Pode reabrir
              qualquer um depois.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmBulk(false)}>
              Cancelar
            </Button>
            <Button onClick={bulkApprove}>Aprovar {approvable.length}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
