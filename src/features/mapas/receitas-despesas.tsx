"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar03Icon,
  FilterRemoveIcon,
  Loading03Icon,
  Package01Icon,
  Xls02Icon,
  ArrowUpRight01Icon,
  ArrowDownLeft01Icon,
  Invoice03Icon,
} from "@hugeicons/core-free-icons";
import { DotPill, EmptyRow, Group, SearchField, StatCard, kzValue, td, th, tr } from "@/components/kit";
import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { REVIEW_LABEL, accountLabel, docAmounts, docDate, fiscalSituation, validationFor } from "@/features/dados/derive";
import { ReviewPill } from "@/features/dados/ui";
import { KIND_COLOR } from "@/features/lotes/status";
import { downloadXlsx, slug } from "@/lib/export/download";
import type { ExportColumn } from "@/lib/export/schema";
import { overallStatus } from "@/lib/rules/validation";
import { formatDate, formatKz, formatDateLong } from "@/lib/format";
import { cn } from "@/lib/utils";

type Kind = "todos" | "compras" | "vendas";

const KIND_TEXT = {
  vendas: { title: "Mapa de receitas", file: "receitas", map: "receitas" as const },
  compras: { title: "Mapa de despesas", file: "despesas", map: "despesas" as const },
};

/** Mapa de receitas (vendas) ou de despesas (compras); sem `fixedKind` mostra os dois. */
export function ReceitasDespesas({ fixedKind }: { fixedKind?: "compras" | "vendas" }) {
  const { empresa, docs, accounts, journals, ctxFor } = useEmpresaData();
  const { recordExport } = useStore();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind>(fixedKind ?? "todos");
  const text = fixedKind ? KIND_TEXT[fixedKind] : { title: "Mapa de receitas e despesas", file: "receitas-despesas", map: "receitas_despesas" as const };
  const [journal, setJournal] = useState("todos");
  const [account, setAccount] = useState("todas");
  const [fiscal, setFiscal] = useState("todas");
  const [from, setFrom] = useState("2026-11-01");
  const [to, setTo] = useState("2026-11-30");
  const [onlyApproved, setOnlyApproved] = useState(false);
  const [busy, setBusy] = useState(false);

  // Documentos não conformes não são reconhecidos: ficam fora do mapa.
  const all = docs
    .map((d) => {
      const results = validationFor(d, ctxFor(d));
      const a = docAmounts(d);
      const debit = d.kind === "compras" ? d.mainAccount : d.partyAccount;
      const credit = d.kind === "compras" ? d.partyAccount : d.mainAccount;
      return { d, status: overallStatus(results), fiscal: fiscalSituation(results), date: docDate(d), debit, credit, ...a };
    })
    .filter((r) => r.status !== "nao_conforme");
  const excluded = docs.length - all.length;

  const usedAccounts = [...new Set(all.flatMap((r) => [r.debit, r.credit]))].sort();
  const q = query.trim().toLowerCase();
  const rows = all
    .filter(
      (r) =>
        (kind === "todos" || r.d.kind === kind) &&
        (journal === "todos" || r.d.journal === journal) &&
        (account === "todas" || r.debit === account || r.credit === account) &&
        (fiscal === "todas" || (fiscal === "regular" ? r.fiscal === "Regular" : r.fiscal !== "Regular")) &&
        (!onlyApproved || r.d.review === "aprovado") &&
        (!from || (r.date ?? "") >= from) &&
        (!to || (r.date ?? "9999") <= to) &&
        (!q || [r.d.fields.number.value, r.d.fields.issuerName.value, r.d.fields.issuerNif.value].join(" ").toLowerCase().includes(q)),
    )
    .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? ""));

  const sum = (k: "compras" | "vendas", f: "base" | "vat" | "total") => rows.filter((r) => r.d.kind === k).reduce((acc, r) => acc + (r[f] ?? 0), 0);
  const count = (k: "compras" | "vendas") => rows.filter((r) => r.d.kind === k).length;
  const filtersActive = query || (!fixedKind && kind !== "todos") || journal !== "todos" || account !== "todas" || fiscal !== "todas" || onlyApproved;
  const journalName = (c: string) => journals.find((j) => j.code === c)?.name ?? "";
  const pending = rows.filter((r) => r.d.review !== "aprovado").length;

  async function exportXlsx() {
    const columns: ExportColumn[] = [
      { header: "Diário", key: "diario", width: 16 },
      { header: "Conta débito", key: "debito", width: 40 },
      { header: "Conta crédito", key: "credito", width: 40 },
      { header: "Data", key: "data", width: 12 },
      { header: "Documento", key: "tipo", width: 11 },
      { header: "Número", key: "numero", width: 18 },
      { header: "Fornecedor / cliente", key: "terceiro", width: 32 },
      { header: "NIF", key: "nif", width: 14 },
      { header: "Descrição", key: "descricao", width: 44 },
      { header: "Valor", key: "valor", kind: "money", width: 16 },
      { header: "IVA", key: "iva", kind: "money", width: 14 },
      { header: "Total", key: "total", kind: "money", width: 16 },
      { header: "Situação fiscal", key: "fiscal", width: 22 },
      { header: "Estado de revisão", key: "revisao", width: 14 },
      { header: "Possível activo fixo", key: "activo", width: 12 },
      { header: "Documento original", key: "origem", width: 44 },
    ];
    const money = (c: number | null) => (c === null ? null : c / 100);
    setBusy(true);
    try {
      const fileName = `${text.file}-${slug(empresa.name)}-${from.slice(0, 7)}.xlsx`;
      await downloadXlsx({
        fileName,
        sheets: [
          {
            name: text.title.replace("Mapa de ", "").replace(/^./, (c) => c.toUpperCase()),
            title: text.title,
            meta: [
              ["Empresa", `${empresa.name} · NIF ${empresa.nif}`],
              ["Período", `${formatDate(from)} a ${formatDate(to)}`],
              ["Filtros", onlyApproved ? "Só aprovados" : "Todos os estados de revisão"],
              ["Gerado por", "MIURA"],
            ],
            columns,
            rows: rows.map((r) => ({
              data: r.date ? formatDate(r.date) : null,
              tipo: r.d.fields.docType.value,
              numero: r.d.fields.number.value,
              terceiro: r.d.fields.issuerName.value,
              nif: r.d.fields.issuerNif.value,
              descricao: r.d.fields.description.value,
              valor: money(r.base),
              iva: money(r.vat),
              total: money(r.total),
              diario: `${r.d.journal} ${journalName(r.d.journal)}`,
              debito: accountLabel(accounts, r.debit),
              credito: accountLabel(accounts, r.credit),
              fiscal: r.fiscal,
              revisao: REVIEW_LABEL[r.d.review],
              activo: r.d.asset ? "Sim" : "Não",
              origem: `${r.d.fileName}${r.d.pages > 1 ? ` (pág. ${r.d.page})` : ""}`,
            })),
            // Totais só quando o mapa tem um único tipo de operação (receitas e despesas não se somam).
            totals: kind === "todos" ? undefined : { descricao: "Total", valor: money(sum(kind, "base")), iva: money(sum(kind, "vat")), total: money(sum(kind, "total")) },
          },
        ],
      });
      recordExport({ empresaId: empresa.id, map: text.map, fileName, rows: rows.length, filters: `${formatDate(from)} – ${formatDate(to)}${onlyApproved ? " · aprovados" : ""}` });
      toast.success("Mapa exportado", { description: `${fileName} · ${rows.length} linhas` });
    } catch {
      toast.error("Não foi possível exportar o mapa.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {fixedKind ? (
          <>
            <StatCard
              label={fixedKind === "vendas" ? "Receitas (sem IVA)" : "Despesas (sem IVA)"}
              icon={fixedKind === "vendas" ? ArrowUpRight01Icon : ArrowDownLeft01Icon}
              value={kzValue(sum(fixedKind, "base"))}
              suffix="Kz"
              hint={`${count(fixedKind)} ${fixedKind === "vendas" ? "facturas de venda" : "facturas de compra"}`}
            />
            <StatCard
              label={fixedKind === "vendas" ? "IVA liquidado" : "IVA suportado"}
              icon={Invoice03Icon}
              value={kzValue(sum(fixedKind, "vat"))}
              suffix="Kz"
              hint={fixedKind === "vendas" ? "3453 · nas vendas" : "3451 · nas compras"}
              delay={60}
            />
            <StatCard label="Total com IVA" icon={Invoice03Icon} value={kzValue(sum(fixedKind, "total"))} suffix="Kz" hint="valor das facturas" delay={120} />
            <StatCard label="Por aprovar" icon={Calendar03Icon} value={String(pending)} hint={pending === 1 ? "linha ainda em revisão" : "linhas ainda em revisão"} delay={180} />
          </>
        ) : (
          <>
            <StatCard label="Receitas (sem IVA)" icon={ArrowUpRight01Icon} value={kzValue(sum("vendas", "base"))} suffix="Kz" hint={`${count("vendas")} facturas de venda`} />
            <StatCard label="Despesas (sem IVA)" icon={ArrowDownLeft01Icon} value={kzValue(sum("compras", "base"))} suffix="Kz" hint={`${count("compras")} facturas de compra`} delay={60} />
            <StatCard label="IVA liquidado" icon={Invoice03Icon} value={kzValue(sum("vendas", "vat"))} suffix="Kz" hint="3453 · nas vendas" delay={120} />
            <StatCard label="IVA suportado" icon={Invoice03Icon} value={kzValue(sum("compras", "vat"))} suffix="Kz" hint="3451 · nas compras" delay={180} />
          </>
        )}
      </div>

      <div className="intro space-y-3 rounded-[16px] border border-neutral-200 bg-neutral-50 p-3" style={{ "--d": "200ms" } as React.CSSProperties}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchField value={query} onChange={setQuery} placeholder="Fornecedor, cliente, NIF ou n.º factura…" className="lg:w-80" />
          <div className="flex items-center gap-2">
            <div className="w-40">
              <DatePicker id="map-from" value={from} onChange={setFrom} placeholder="De" className="h-10 text-[14px]" />
            </div>
            <span className="text-neutral-400">–</span>
            <div className="w-40">
              <DatePicker id="map-to" value={to} onChange={setTo} placeholder="Até" min={from} className="h-10 text-[14px]" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-[14px] text-neutral-700 lg:ml-auto">
            <Switch checked={onlyApproved} onCheckedChange={setOnlyApproved} />
            Só aprovados
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          {!fixedKind && (
            <Select value={kind} onValueChange={(v) => setKind(v as Kind)}>
              <SelectTrigger aria-label="Tipo de operação" className="h-10 w-52 bg-surface text-[14px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="todos">Compras e vendas</SelectItem>
                <SelectItem value="compras">Só compras</SelectItem>
                <SelectItem value="vendas">Só vendas</SelectItem>
              </SelectContent>
            </Select>
          )}
          <Select value={journal} onValueChange={setJournal}>
            <SelectTrigger aria-label="Diário" className="h-10 w-44 bg-surface text-[14px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" className="max-h-72">
              <SelectItem value="todos">Todos os diários</SelectItem>
              {journals.map((j) => (
                <SelectItem key={j.code} value={j.code}>
                  {j.code} {j.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={account} onValueChange={setAccount}>
            <SelectTrigger aria-label="Conta" className="h-10 w-60 bg-surface text-[14px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" className="max-h-72">
              <SelectItem value="todas">Todas as contas</SelectItem>
              {usedAccounts.map((c) => (
                <SelectItem key={c} value={c}>
                  {accountLabel(accounts, c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={fiscal} onValueChange={setFiscal}>
            <SelectTrigger aria-label="Situação fiscal" className="h-10 w-60 bg-surface text-[14px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="todas">Qualquer situação fiscal</SelectItem>
              <SelectItem value="regular">Regular</SelectItem>
              <SelectItem value="reservas">Com reservas</SelectItem>
            </SelectContent>
          </Select>
          {filtersActive && (
            <Button
              variant="ghost"
              className="h-10"
              onClick={() => {
                setQuery("");
                setKind(fixedKind ?? "todos");
                setJournal("todos");
                setAccount("todas");
                setFiscal("todas");
                setOnlyApproved(false);
              }}
            >
              <HugeiconsIcon icon={FilterRemoveIcon} size={16} />
              Limpar filtros
            </Button>
          )}
        </div>
      </div>

      <Group
        title={text.title}
        icon={Calendar03Icon}
        count={rows.length}
        description={`${formatDateLong(from)} a ${formatDateLong(to)}`}
        delay={260}
        action={
          <Button onClick={exportXlsx} disabled={busy || rows.length === 0}>
            <HugeiconsIcon icon={busy ? Loading03Icon : Xls02Icon} size={17} className={cn(busy && "animate-spin")} />
            Exportar .xlsx
          </Button>
        }
        bodyClassName="overflow-hidden"
      >
        {(pending > 0 || excluded > 0) && (
          <p className="border-b border-neutral-200 bg-amber-50/60 px-4 py-2.5 text-[14px] text-amber-900">
            {pending > 0 && (
              <>
                {pending} {pending === 1 ? "linha ainda não está aprovada" : "linhas ainda não estão aprovadas"} — <Link href="/revisao" className="font-medium underline underline-offset-2">rever agora</Link>.{" "}
              </>
            )}
            {excluded > 0 && `${excluded} ${excluded === 1 ? "documento não conforme fica" : "documentos não conformes ficam"} fora do mapa.`}
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1700px] border-collapse">
            <thead>
              <tr>
                {["Diário", "Conta débito", "Conta crédito", "Data", "Documento", "N.º factura", "Fornecedor / cliente", "Descrição", "Valor", "IVA", "Total", "Situação fiscal", "Revisão", "Activo", "Original"].map((h, i) => (
                  <th key={h} scope="col" className={cn(th, i >= 8 && i <= 10 && "text-right")}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <EmptyRow cols={15}>Nenhuma linha no período e filtros escolhidos.</EmptyRow>
              ) : (
                rows.map((r) => (
                  <tr key={r.d.id} className={tr}>
                    <td className={td}>
                      {r.d.journal} {journalName(r.d.journal)}
                    </td>
                    <td className={cn(td, "max-w-[260px] truncate")} title={accountLabel(accounts, r.debit)}>
                      {accountLabel(accounts, r.debit)}
                    </td>
                    <td className={cn(td, "max-w-[260px] truncate")} title={accountLabel(accounts, r.credit)}>
                      {accountLabel(accounts, r.credit)}
                    </td>
                    <td className={cn(td, "tabular-nums")}>{r.date ? formatDate(r.date) : "—"}</td>
                    <td className={td}>
                      <DotPill color={KIND_COLOR[r.d.kind]}>{r.d.fields.docType.value}</DotPill>
                    </td>
                    <td className={cn(td, "font-medium")}>{r.d.fields.number.value}</td>
                    <td className={cn(td, "max-w-[220px] truncate")}>{r.d.fields.issuerName.value}</td>
                    <td className={cn(td, "max-w-[260px] truncate text-neutral-600")} title={r.d.fields.description.value ?? ""}>
                      {r.d.fields.description.value}
                    </td>
                    <td className={cn(td, "text-right tabular-nums")}>{r.base !== null ? formatKz(r.base) : "—"}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{r.vat !== null ? formatKz(r.vat) : "—"}</td>
                    <td className={cn(td, "text-right font-medium tabular-nums")}>{r.total !== null ? formatKz(r.total) : "—"}</td>
                    <td className={cn(td, r.fiscal === "Regular" ? "text-neutral-600" : "text-amber-700")}>{r.fiscal}</td>
                    <td className={td}>
                      <ReviewPill state={r.d.review} bare />
                    </td>
                    <td className={td}>
                      {r.d.asset ? (
                        <span className="inline-flex items-center gap-1.5 text-[14px] text-brand-700">
                          <HugeiconsIcon icon={Package01Icon} size={15} /> Sim
                        </span>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>
                    <td className={td}>
                      <Link href={`/revisao?doc=${r.d.id}`} className="text-[14px] text-brand-700 underline-offset-2 hover:underline">
                        Abrir factura
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                {(["vendas", "compras"] as const)
                  .filter((k) => rows.some((r) => r.d.kind === k))
                  .map((k, i) => {
                    const n = rows.filter((r) => r.d.kind === k).length;
                    return (
                      <tr key={k} className={cn("bg-neutral-50 font-medium", i === 0 ? "border-t border-neutral-300" : "border-t border-neutral-200")}>
                        <td colSpan={8} className={cn(td, "text-neutral-600")}>
                          Total {k === "vendas" ? "receitas" : "despesas"} · {n} {n === 1 ? "documento" : "documentos"}
                        </td>
                        <td className={cn(td, "text-right tabular-nums")}>{formatKz(sum(k, "base"))}</td>
                        <td className={cn(td, "text-right tabular-nums")}>{formatKz(sum(k, "vat"))}</td>
                        <td className={cn(td, "text-right tabular-nums")}>{formatKz(sum(k, "total"))}</td>
                        <td colSpan={4} className={td} />
                      </tr>
                    );
                  })}
              </tfoot>
            )}
          </table>
        </div>
      </Group>
    </div>
  );
}
