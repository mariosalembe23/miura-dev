"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { DeliveryTruck01Icon, File02Icon, Invoice03Icon, Loading03Icon, UserMultipleIcon, Xls02Icon } from "@hugeicons/core-free-icons";
import { EmptyRow, Group, SearchField, StatCard, kzValue, td, th, tr } from "@/components/kit";
import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { accountLabel, docAmounts, docDate, validationFor } from "@/features/dados/derive";
import type { Doc } from "@/features/dados/types";
import { downloadXlsx, slug } from "@/lib/export/download";
import { overallStatus } from "@/lib/rules/validation";
import { formatDate, formatKz, formatDateLong } from "@/lib/format";

const money = (c: number) => formatKz(c).replace(/ Kz$/, "");
import { cn } from "@/lib/utils";

type Party = {
  key: string;
  name: string;
  nif: string | null;
  accounts: string[];
  docs: Doc[];
  base: number;
  vat: number;
  total: number;
  pending: number;
  last: string | null;
};

const TEXT = {
  compras: { title: "Mapa de fornecedores", one: "fornecedor", many: "fornecedores", file: "fornecedores", map: "fornecedores" as const, icon: DeliveryTruck01Icon },
  vendas: { title: "Mapa de clientes", one: "cliente", many: "clientes", file: "clientes", map: "clientes" as const, icon: UserMultipleIcon },
};

/**
 * Totais facturados por fornecedor (compras) ou cliente (vendas), a partir das facturas lidas.
 * Os pagamentos e recebimentos ainda não são lidos, por isso não há saldo em dívida.
 */
export function PartyMap({ kind }: { kind: "compras" | "vendas" }) {
  const t = TEXT[kind];
  const { empresa, docs, accounts, ctxFor } = useEmpresaData();
  const { recordExport } = useStore();
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("2026-11-01");
  const [to, setTo] = useState("2026-11-30");
  const [busy, setBusy] = useState(false);

  const groups = new Map<string, Party>();
  for (const d of docs) {
    if (d.kind !== kind) continue;
    if (overallStatus(validationFor(d, ctxFor(d))) === "nao_conforme") continue;
    const date = docDate(d);
    if ((from && (date ?? "") < from) || (to && (date ?? "9999") > to)) continue;
    const name = d.fields.issuerName.value ?? "Nome em falta";
    const nif = d.fields.issuerNif.value;
    // Agrupa pelo NIF; sem NIF, pelo nome (fica assinalado).
    const key = nif?.replace(/\D/g, "") || `nome:${name.toLowerCase()}`;
    const a = docAmounts(d);
    const g = groups.get(key) ?? { key, name, nif, accounts: [], docs: [], base: 0, vat: 0, total: 0, pending: 0, last: null };
    g.docs.push(d);
    g.base += a.base ?? 0;
    g.vat += a.vat ?? 0;
    g.total += a.total ?? 0;
    if (d.review !== "aprovado") g.pending++;
    if (!g.accounts.includes(d.partyAccount)) g.accounts.push(d.partyAccount);
    if (date && (!g.last || date > g.last)) g.last = date;
    groups.set(key, g);
  }
  const q = query.trim().toLowerCase();
  const rows = [...groups.values()]
    .filter((g) => !q || `${g.name} ${g.nif ?? ""}`.toLowerCase().includes(q))
    .sort((a, b) => b.total - a.total);
  const sum = (f: "base" | "vat" | "total") => rows.reduce((acc, g) => acc + g[f], 0);
  const invoices = rows.reduce((acc, g) => acc + g.docs.length, 0);
  const noNif = rows.filter((g) => !g.nif).length;

  async function exportXlsx() {
    setBusy(true);
    try {
      const fileName = `${t.file}-${slug(empresa.name)}-${from.slice(0, 7)}.xlsx`;
      await downloadXlsx({
        fileName,
        sheets: [
          {
            name: t.title.replace("Mapa de ", "").replace(/^./, (c) => c.toUpperCase()),
            title: t.title,
            meta: [
              ["Empresa", `${empresa.name} · NIF ${empresa.nif}`],
              ["Período", `${formatDate(from)} a ${formatDate(to)}`],
              ["Nota", "Valores facturados. Pagamentos e recebimentos ainda não são lidos."],
              ["Gerado por", "MIURA"],
            ],
            columns: [
              { header: "N.º conta", key: "conta", width: 40 },
              { header: kind === "compras" ? "Fornecedor" : "Cliente", key: "nome", width: 34 },
              { header: "NIF", key: "nif", width: 14 },
              { header: "Facturas", key: "facturas", kind: "int", width: 10 },
              { header: "Valor sem IVA", key: "valor", kind: "money", width: 16 },
              { header: "IVA", key: "iva", kind: "money", width: 14 },
              { header: "Total", key: "total", kind: "money", width: 16 },
              { header: "Por aprovar", key: "pendentes", kind: "int", width: 12 },
              { header: "Última factura", key: "ultima", width: 14 },
            ],
            rows: rows.map((g) => ({
              nome: g.name,
              nif: g.nif,
              conta: g.accounts.map((c) => accountLabel(accounts, c)).join("; "),
              facturas: g.docs.length,
              valor: g.base / 100,
              iva: g.vat / 100,
              total: g.total / 100,
              pendentes: g.pending,
              ultima: g.last ? formatDate(g.last) : null,
            })),
            totals: { conta: "Total", facturas: invoices, valor: sum("base") / 100, iva: sum("vat") / 100, total: sum("total") / 100 },
          },
        ],
      });
      recordExport({ empresaId: empresa.id, map: t.map, fileName, rows: rows.length, filters: `${formatDate(from)} – ${formatDate(to)}` });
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
        <StatCard label={t.many.replace(/^./, (c) => c.toUpperCase())} icon={t.icon} value={String(rows.length)} hint={noNif ? `${noNif} sem NIF` : "todos com NIF"} />
        <StatCard label="Facturas" icon={File02Icon} value={String(invoices)} hint="no período" delay={60} />
        <StatCard label="Valor sem IVA" icon={Invoice03Icon} value={kzValue(sum("base"))} suffix="Kz" delay={120} />
        <StatCard label="Total facturado" icon={Invoice03Icon} value={kzValue(sum("total"))} suffix="Kz" hint="com IVA" delay={180} />
      </div>

      <div className="intro flex flex-col gap-3 rounded-[16px] border border-neutral-200 bg-neutral-50 p-3 lg:flex-row lg:items-center" style={{ "--d": "200ms" } as React.CSSProperties}>
        <SearchField value={query} onChange={setQuery} placeholder={`Nome ou NIF do ${t.one}…`} className="lg:w-80" />
        <div className="flex items-center gap-2">
          <div className="w-40">
            <DatePicker id={`${t.file}-from`} value={from} onChange={setFrom} placeholder="De" className="h-10 text-[14px]" />
          </div>
          <span className="text-neutral-400">–</span>
          <div className="w-40">
            <DatePicker id={`${t.file}-to`} value={to} onChange={setTo} placeholder="Até" min={from} className="h-10 text-[14px]" />
          </div>
        </div>
      </div>

      <Group
        title={t.title}
        icon={t.icon}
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
        <p className="border-b border-neutral-200 bg-neutral-50 px-4 py-2.5 text-[14px] text-neutral-600">
          Valores facturados no período. {kind === "compras" ? "Os pagamentos" : "Os recebimentos"} ainda não são lidos, por isso o mapa não mostra saldos em dívida.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse">
            <thead>
              <tr>
                {["N.º conta", kind === "compras" ? "Fornecedor" : "Cliente", "NIF", "Facturas", "Valor sem IVA (Kz)", "IVA (Kz)", "Total (Kz)", "Por aprovar", "Última factura"].map((h, i) => (
                  <th key={h} scope="col" className={cn(th, i >= 3 && i <= 7 && "text-right")}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <EmptyRow cols={9}>Nenhum {t.one} com facturas no período.</EmptyRow>
              ) : (
                rows.map((g) => (
                  <tr key={g.key} className={tr}>
                    <td className={cn(td, "max-w-[140px] truncate font-medium tabular-nums")} title={g.accounts.map((c) => accountLabel(accounts, c)).join("; ")}>
                      {g.accounts.length ? g.accounts.join("; ") : <span className="text-amber-700">Em falta</span>}
                    </td>
                    <td className={cn(td, "max-w-[240px] truncate")} title={g.name}>
                      {g.docs.length === 1 ? (
                        <Link href={`/revisao?doc=${g.docs[0].id}`} className="underline-offset-4 hover:underline">
                          {g.name}
                        </Link>
                      ) : (
                        g.name
                      )}
                    </td>
                    <td className={cn(td, "tabular-nums")}>{g.nif ?? <span className="text-amber-700">Em falta</span>}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{g.docs.length}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{money(g.base)}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{money(g.vat)}</td>
                    <td className={cn(td, "text-right font-medium tabular-nums")}>{money(g.total)}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{g.pending || <span className="text-neutral-300">—</span>}</td>
                    <td className={cn(td, "tabular-nums")}>{g.last ? formatDate(g.last) : "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr className="border-t border-neutral-300 bg-neutral-50 font-medium">
                  <td colSpan={3} className={cn(td, "text-neutral-600")}>
                    Total · {rows.length} {rows.length === 1 ? t.one : t.many}
                  </td>
                  <td className={cn(td, "text-right tabular-nums")}>{invoices}</td>
                  <td className={cn(td, "text-right tabular-nums")}>{money(sum("base"))}</td>
                  <td className={cn(td, "text-right tabular-nums")}>{money(sum("vat"))}</td>
                  <td className={cn(td, "text-right tabular-nums")}>{money(sum("total"))}</td>
                  <td colSpan={2} className={td} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Group>
    </div>
  );
}
