"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon, Note01Icon, Xls02Icon } from "@hugeicons/core-free-icons";
import { EmptyRow, Group, Pagination, td, th } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { docDate, entryFor, validationFor } from "@/features/dados/derive";
import { downloadXlsx, slug } from "@/lib/export/download";
import { overallStatus } from "@/lib/rules/validation";
import { formatDate, formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 5;
const money = (c: number) => formatKz(c).replace(/ Kz$/, "");

/**
 * Mapa de lançamento (v1.4 §3.2): por operação, um diário, um documento, uma data e um n.º de factura,
 * centrados em relação às linhas de débito e crédito do lançamento.
 */
export function EntryMap() {
  const { empresa, docs, batches, accounts, journals, ctxFor, journalDocOf } = useEmpresaData();
  const { recordExport } = useStore();
  const [batchId, setBatchId] = useState("todos");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);

  const withDocs = batches.filter((b) => docs.some((d) => d.batchId === b.id));
  const all = docs
    .filter((d) => batchId === "todos" || d.batchId === batchId)
    .map((d) => ({ d, date: docDate(d), lines: entryFor(d, ctxFor(d).ivaRegime), jdoc: journalDocOf(d), status: overallStatus(validationFor(d, ctxFor(d))) }));
  const excluded = all.filter((r) => r.status === "nao_conforme").length;
  const rows = all.filter((r) => r.status !== "nao_conforme").sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "") || a.d.id.localeCompare(b.d.id));
  const noDoc = rows.filter((r) => !r.jdoc).length;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const accountName = (code: string) => accounts.find((a) => a.code === code)?.name ?? null;
  const journalLabel = (code: string) => journals.find((j) => j.code === code)?.name ?? "";

  async function exportXlsx() {
    setBusy(true);
    try {
      const batch = batches.find((b) => b.id === batchId);
      const fileName = `lancamentos-${slug(empresa.name)}${batch ? `-${slug(batch.code)}` : ""}.xlsx`;
      await downloadXlsx({
        fileName,
        sheets: [
          {
            name: "Mapa de lançamento",
            title: "Mapa de lançamento",
            meta: [
              ["Empresa", `${empresa.name} · NIF ${empresa.nif}`],
              ["Envio", batch ? batch.code : "Todos os envios"],
              ["Gerado por", "MIURA"],
            ],
            columns: [
              { header: "Diário", key: "diario", width: 8 },
              { header: "Documento", key: "documento", width: 11 },
              { header: "Data", key: "data", width: 12 },
              { header: "N.º da factura", key: "factura", width: 20 },
              { header: "N.º da conta", key: "conta", width: 14 },
              { header: "Descrição da conta", key: "descricao", width: 42 },
              { header: "Débito", key: "debito", kind: "money", width: 16 },
              { header: "Crédito", key: "credito", kind: "money", width: 16 },
            ],
            // No Excel os quatro campos repetem-se em cada linha, para filtrar e ordenar sem perder a operação.
            rows: rows.flatMap((r) =>
              r.lines.map((l) => ({
                diario: r.d.journal,
                documento: r.jdoc,
                data: r.date ? formatDate(r.date) : null,
                factura: r.d.fields.number.value,
                conta: l.account,
                descricao: accountName(l.account) ?? "Conta não existe no plano",
                debito: l.side === "D" ? l.amountCents / 100 : null,
                credito: l.side === "C" ? l.amountCents / 100 : null,
              })),
            ),
          },
        ],
      });
      recordExport({ empresaId: empresa.id, map: "lancamentos", fileName, rows: rows.length, filters: batch ? batch.code : "Todos os envios" });
      toast.success("Mapa de lançamento exportado", { description: `${fileName} · ${rows.length} operações` });
    } catch {
      toast.error("Não foi possível exportar o mapa.");
    } finally {
      setBusy(false);
    }
  }

  const center = "align-middle";

  return (
    <div id="mapa-lancamento" className="scroll-mt-24">
      <Group
        title="Mapa de lançamento"
        icon={Note01Icon}
        count={rows.length}
        description="gerado a partir dos documentos lidos"
        delay={180}
        action={
          <div className="flex items-center gap-2">
            <Select
              value={batchId}
              onValueChange={(v) => {
                setBatchId(v);
                setPage(1);
              }}
            >
              <SelectTrigger aria-label="Filtrar por envio" className="h-9 w-48 text-[14px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="end">
                <SelectItem value="todos">Todos os envios</SelectItem>
                {withDocs.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button className="h-9" onClick={exportXlsx} disabled={busy || rows.length === 0}>
              <HugeiconsIcon icon={busy ? Loading03Icon : Xls02Icon} size={17} className={cn(busy && "animate-spin")} />
              <span className="hidden sm:inline">Exportar .xlsx</span>
            </Button>
          </div>
        }
        bodyClassName="overflow-hidden"
      >
        {(noDoc > 0 || excluded > 0) && (
          <p className="border-b border-neutral-200 bg-amber-50/60 px-4 py-2.5 text-[14px] text-amber-900">
            {noDoc > 0 && (
              <>
                {noDoc} {noDoc === 1 ? "operação está" : "operações estão"} sem documento porque o diário ainda não tem tipos de documento registados —{" "}
                <Link href="/contabilidade/diarios" className="font-medium underline underline-offset-2">
                  registar em Diários e documentos
                </Link>
                .{" "}
              </>
            )}
            {excluded > 0 && `${excluded} ${excluded === 1 ? "documento não conforme fica" : "documentos não conformes ficam"} fora do mapa.`}
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] table-fixed border-collapse">
            <colgroup>
              <col className="w-[76px]" />
              <col className="w-[110px]" />
              <col className="w-[112px]" />
              <col className="w-[150px]" />
              <col className="w-[104px]" />
              <col />
              <col className="w-[130px]" />
              <col className="w-[130px]" />
            </colgroup>
            <thead>
              <tr>
                {["Diário", "Documento", "Data", "N.º da factura", "N.º da conta", "Descrição da conta", "Débito", "Crédito"].map((h, i) => (
                  <th key={h} scope="col" className={cn(th, i >= 6 && "text-right", i < 2 && "text-center")}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            {visible.length === 0 ? (
              <tbody>
                <EmptyRow cols={8}>Ainda não há documentos lidos. O mapa aparece quando o MIURA termina a leitura de um envio.</EmptyRow>
              </tbody>
            ) : (
              visible.map((r) => {
                const span = Math.max(1, r.lines.length);
                return (
                  <tbody key={r.d.id} className="border-t border-neutral-200 transition-colors hover:bg-neutral-50/70">
                    {(r.lines.length ? r.lines : [null]).map((l, i) => (
                      <tr key={i} className={cn(i > 0 && "border-t border-neutral-100")}>
                        {i === 0 && (
                          <>
                            <td rowSpan={span} className={cn(td, center, "text-center font-medium tabular-nums")} title={journalLabel(r.d.journal)}>
                              {r.d.journal}
                            </td>
                            <td rowSpan={span} className={cn(td, center, "text-center tabular-nums")}>
                              {r.jdoc ?? <span className="inline-flex h-6 items-center rounded-[6px] bg-amber-50 px-2 text-[13px] font-medium text-amber-800">Em falta</span>}
                            </td>
                            <td rowSpan={span} className={cn(td, center, "tabular-nums")}>
                              {r.date ? formatDate(r.date) : <span className="text-amber-700">Em falta</span>}
                            </td>
                            <td rowSpan={span} className={cn(td, center, "truncate font-medium")}>
                              <Link href={`/revisao?doc=${r.d.id}`} className="underline-offset-4 hover:text-brand-700 hover:underline">
                                {r.d.fields.number.value ?? "Em falta"}
                              </Link>
                            </td>
                          </>
                        )}
                        {l ? (
                          <>
                            <td className={cn(td, "h-11 tabular-nums", i > 0 && "border-l border-neutral-100")}>{l.account}</td>
                            <td className={cn(td, "h-11 truncate")} title={accountName(l.account) ?? undefined}>
                              {accountName(l.account) ?? <span className="text-amber-700">Não existe no plano</span>}
                            </td>
                            <td className={cn(td, "h-11 text-right tabular-nums")}>{l.side === "D" ? money(l.amountCents) : ""}</td>
                            <td className={cn(td, "h-11 text-right tabular-nums")}>{l.side === "C" ? money(l.amountCents) : ""}</td>
                          </>
                        ) : (
                          <td colSpan={4} className={cn(td, "text-neutral-500")}>
                            Sem lançamento: o valor sem IVA está em falta.
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                );
              })
            )}
          </table>
        </div>
        <Pagination page={current} pages={pages} total={rows.length} pageSize={PAGE_SIZE} onPage={setPage} />
      </Group>
    </div>
  );
}
