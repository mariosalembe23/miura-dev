"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Calendar03Icon,
  CheckListIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Download01Icon,
  File02Icon,
  Folder01Icon,
  InboxIcon,
  Layers01Icon,
  Loading03Icon,
  MultiplicationSignCircleIcon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import {
  Checkbox,
  DotPill,
  EmptyRow,
  Group,
  Pagination,
  SearchField,
  StatusPill,
  Th,
  UnderlineTabs,
  td,
  th,
  tr,
  type TabItem,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate, formatPeriod } from "@/lib/format";
import { cn } from "@/lib/utils";
import { KIND_COLOR, STATUS_STYLE, statusText } from "./status";
import { BATCH_KIND_LABEL, type Batch, type BatchKind, type BatchStatus } from "./types";

type View = "todos" | "a_processar" | "em_revisao" | "concluido" | "erro";
const PAGE_SIZE = 6;

function matchesView(b: Batch, view: View) {
  if (view === "todos") return true;
  if (view === "a_processar") return b.status === "a_processar" || b.status === "em_fila";
  return b.status === (view as BatchStatus);
}

function exportCsv(batches: Batch[], empresaName: string) {
  const header = ["Envio", "Tipo", "Documentos", "Início do período", "Fim do período", "Enviado em", "Estado"];
  const rows = batches.map((b) => [
    b.code,
    BATCH_KIND_LABEL[b.kind],
    String(b.documentCount),
    formatDate(b.periodStart),
    formatDate(b.periodEnd),
    formatDate(b.submittedAt),
    statusText(b),
  ]);
  const escape = (v: string) => (/[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  // `;` como separador e BOM para o Excel em português abrir correctamente.
  const csv = "﻿" + [header, ...rows].map((r) => r.map(escape).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `envios-${empresaName.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success(`${batches.length} ${batches.length === 1 ? "envio exportado" : "envios exportados"} para CSV`);
}

export function BatchesTable({
  batches,
  empresaName,
  highlightId,
}: {
  batches: Batch[];
  empresaName: string;
  highlightId: string | null;
}) {
  const [view, setView] = useState<View>("todos");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<BatchKind | "todos">("todos");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const count = (v: View) => batches.filter((b) => matchesView(b, v)).length;
  const tabs: TabItem<View>[] = [
    { value: "todos", label: "Todos", icon: InboxIcon, count: count("todos") },
    { value: "a_processar", label: "A processar", icon: Loading03Icon, count: count("a_processar") },
    { value: "em_revisao", label: "Em revisão", icon: CheckListIcon, count: count("em_revisao") },
    { value: "concluido", label: "Concluídos", icon: CheckmarkCircle02Icon, count: count("concluido") },
    { value: "erro", label: "Com erro", icon: MultiplicationSignCircleIcon, count: count("erro") },
  ];

  const q = query.trim().toLowerCase();
  const filtered = batches.filter(
    (b) =>
      matchesView(b, view) &&
      (kind === "todos" || b.kind === kind) &&
      (!q || [b.code, BATCH_KIND_LABEL[b.kind], formatPeriod(b.periodStart, b.periodEnd)].join(" ").toLowerCase().includes(q)),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const selectedRows = filtered.filter((b) => selected.has(b.id));
  const allOnPage = rows.length > 0 && rows.every((b) => selected.has(b.id));
  const someOnPage = rows.some((b) => selected.has(b.id));

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const togglePage = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      for (const b of rows) {
        if (allOnPage) next.delete(b.id);
        else next.add(b.id);
      }
      return next;
    });
  const resetPage = () => setPage(1);

  return (
    <div className="intro space-y-4" style={{ "--d": "220ms" } as React.CSSProperties}>
      <UnderlineTabs
        label="Filtrar envios por estado"
        tabs={tabs}
        value={view}
        onChange={(v) => {
          setView(v);
          resetPage();
        }}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchField
          value={query}
          onChange={(v) => {
            setQuery(v);
            resetPage();
          }}
          placeholder="Pesquisar envio, tipo ou período…"
          className="sm:w-96"
        />
        <div className="flex items-center gap-2">
          <Select
            value={kind}
            onValueChange={(v) => {
              setKind(v as BatchKind | "todos");
              resetPage();
            }}
          >
            <SelectTrigger aria-label="Filtrar por tipo" className="h-10 w-48 text-[14px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="end">
              <SelectItem value="todos">Todos os tipos</SelectItem>
              <SelectItem value="compras">Compras</SelectItem>
              <SelectItem value="vendas">Vendas</SelectItem>
              <SelectItem value="misto">Compras e vendas</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-10" onClick={() => exportCsv(filtered, empresaName)} disabled={filtered.length === 0}>
            <HugeiconsIcon icon={Download01Icon} size={17} />
            Exportar
          </Button>
        </div>
      </div>

      <Group
        title="Envios"
        icon={Folder01Icon}
        count={filtered.length}
        description={empresaName}
        action={
          selectedRows.length > 0 && (
            <span className="flex animate-in items-center gap-2 text-[14px] duration-200 fade-in">
              <span className="text-neutral-600 tabular-nums">{selectedRows.length} seleccionados</span>
              <Button size="sm" className="h-8" onClick={() => exportCsv(selectedRows, empresaName)}>
                <HugeiconsIcon icon={Download01Icon} size={15} />
                Exportar selecção
              </Button>
              <Button size="sm" variant="ghost" className="h-8" onClick={() => setSelected(new Set())}>
                Limpar
              </Button>
            </span>
          )
        }
        bodyClassName="overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr>
                <th scope="col" className={cn(th, "w-12 pr-0")}>
                  <Checkbox checked={allOnPage} indeterminate={!allOnPage && someOnPage} onChange={togglePage} label="Seleccionar todos os envios desta página" />
                </th>
                <Th icon={Folder01Icon}>Envio</Th>
                <Th icon={Layers01Icon}>Tipo</Th>
                <Th icon={Calendar03Icon}>Período</Th>
                <Th icon={File02Icon} className="text-right">
                  Documentos
                </Th>
                <Th icon={Upload04Icon}>Enviado</Th>
                <Th icon={Clock01Icon}>Estado</Th>
                <th scope="col" className={cn(th, "w-12")}>
                  <span className="sr-only">Abrir</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <EmptyRow cols={8}>{batches.length === 0 ? "Ainda não há envios. Carregue os primeiros documentos acima." : "Nenhum envio corresponde aos filtros."}</EmptyRow>
              ) : (
                rows.map((b) => {
                  const s = STATUS_STYLE[b.status];
                  const isSelected = selected.has(b.id);
                  return (
                    <tr key={b.id} className={cn(tr, "group", isSelected && "bg-brand-50/50", b.id === highlightId && "row-new")}>
                      <td className={cn(td, "w-12 pr-0")}>
                        <Checkbox checked={isSelected} onChange={() => toggle(b.id)} label={`Seleccionar ${b.code}`} />
                      </td>
                      <td className={cn(td, "font-medium")}>{b.code}</td>
                      <td className={td}>
                        <DotPill color={KIND_COLOR[b.kind]}>{BATCH_KIND_LABEL[b.kind]}</DotPill>
                      </td>
                      <td className={cn(td, "tabular-nums")}>{formatPeriod(b.periodStart, b.periodEnd)}</td>
                      <td className={cn(td, "text-right tabular-nums")}>{b.documentCount}</td>
                      <td className={cn(td, "text-neutral-600 tabular-nums")}>{formatDate(b.submittedAt)}</td>
                      <td className={td}>
                        <StatusPill tone={s.tone} icon={s.icon} spin={s.spin}>
                          {statusText(b)}
                        </StatusPill>
                      </td>
                      <td className={cn(td, "w-12 px-2")}>
                        <Link
                          href={`/documentos?envio=${b.id}`}
                          aria-label={`Ver documentos de ${b.code}`}
                          className="grid size-8 place-items-center rounded-[8px] text-neutral-400 transition-colors group-hover:text-night hover:bg-neutral-100"
                        >
                          <HugeiconsIcon icon={ArrowRight01Icon} size={17} />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={current} pages={pages} total={filtered.length} pageSize={PAGE_SIZE} onPage={setPage} />
      </Group>
    </div>
  );
}
