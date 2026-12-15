"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  BalanceScaleIcon,
  Calculator01Icon,
  Invoice01Icon,
  Loading03Icon,
  Location01Icon,
  Package01Icon,
  TaskAdd01Icon,
  Xls02Icon,
} from "@hugeicons/core-free-icons";
import { EmptyRow, Group, StatCard, StatusPill, kzValue, UnderlineTabs, td, th, tr, type TabItem } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { accountLabel } from "@/features/dados/derive";
import type { Asset, AssetState } from "@/features/dados/types";
import { accumulatedUntil, depreciationSchedule } from "@/lib/rules/depreciation";
import { TOLERANCE_CENTS } from "@/lib/rules/money";
import { downloadXlsx, slug } from "@/lib/export/download";
import { formatDate, formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";

type Tab = "activos" | "depreciacao" | "sugestoes";

const STATE_LABEL: Record<AssetState, string> = { em_utilizacao: "Em utilização", abatido: "Abatido", vendido: "Vendido" };
const STATE_TONE = { em_utilizacao: "green", abatido: "gray", vendido: "amber" } as const;

/** Linha do mapa de depreciação de um activo num ano. */
function yearRow(a: Asset, year: number) {
  const rows = depreciationSchedule(a.costCents, a.acquisitionDate, a.usefulLifeYears);
  const r = rows.find((x) => x.year === year);
  const prev = rows.filter((x) => x.year < year).at(-1);
  const before = prev?.accumulatedCents ?? 0;
  const quota = r?.quotaCents ?? 0;
  const acc = r?.accumulatedCents ?? (year < Number(a.acquisitionDate.slice(0, 4)) ? 0 : a.costCents);
  return { before, quota, acc, book: a.costCents - acc, rate: 100 / a.usefulLifeYears };
}

function AssetSheet({ asset, onClose }: { asset: Asset | null; onClose: () => void }) {
  const { updateAsset } = useStore();
  const { accounts } = useEmpresaData();
  const a = asset;
  return (
    <Sheet open={!!a} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-[560px]">
        {a && (
          <>
            <SheetHeader className="border-b border-neutral-200 px-5 pt-5 pb-4">
              <p className="text-[13px] text-neutral-500 tabular-nums">{a.code}</p>
              <SheetTitle className="text-[19px] leading-snug">{a.name}</SheetTitle>
              <SheetDescription>{accountLabel(accounts, a.account)}</SheetDescription>
            </SheetHeader>
            <div className="space-y-5 p-5">
              <dl className="grid grid-cols-2 gap-4 text-[14px]">
                <div>
                  <dt className="text-neutral-500">Data de aquisição</dt>
                  <dd className="tabular-nums">{formatDate(a.acquisitionDate)}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Valor de aquisição</dt>
                  <dd className="tabular-nums">{formatKz(a.costCents)}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Fornecedor</dt>
                  <dd>{a.supplier}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">Factura</dt>
                  <dd>
                    {a.docId ? (
                      <Link href={`/revisao?doc=${a.docId}`} className="inline-flex items-center gap-1 text-brand-700 hover:underline">
                        <HugeiconsIcon icon={Invoice01Icon} size={15} />
                        {a.invoice}
                      </Link>
                    ) : (
                      <span title="Activo registado antes do MIURA">{a.invoice}</span>
                    )}
                  </dd>
                </div>
              </dl>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="as-life" className="mb-1.5 block text-[14px] text-neutral-700">
                    Vida útil (anos)
                  </label>
                  <Input
                    id="as-life"
                    key={`${a.id}-${a.usefulLifeYears}`}
                    inputMode="numeric"
                    defaultValue={a.usefulLifeYears}
                    onBlur={(e) => {
                      const v = Number(e.target.value);
                      if (v > 0 && v <= 100) updateAsset(a.id, { usefulLifeYears: v });
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="as-state" className="mb-1.5 block text-[14px] text-neutral-700">
                    Estado
                  </label>
                  <Select value={a.state} onValueChange={(v) => updateAsset(a.id, { state: v as AssetState })}>
                    <SelectTrigger id="as-state" className="h-11 w-full text-[15px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {(Object.keys(STATE_LABEL) as AssetState[]).map((s) => (
                        <SelectItem key={s} value={s}>
                          {STATE_LABEL[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <label htmlFor="as-loc" className="mb-1.5 block text-[14px] text-neutral-700">
                    Localização
                  </label>
                  <Input id="as-loc" key={`${a.id}-${a.location}`} defaultValue={a.location} placeholder="Escritório Talatona" onBlur={(e) => updateAsset(a.id, { location: e.target.value.trim() })} />
                </div>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-[14px] font-medium">
                  <HugeiconsIcon icon={Calculator01Icon} size={16} className="text-neutral-500" />
                  Plano de depreciação · quotas constantes ({(100 / a.usefulLifeYears).toFixed(2).replace(".", ",")}% ao ano)
                </p>
                <div className="overflow-hidden rounded-[12px] border border-neutral-200">
                  <table className="w-full border-collapse text-[14px]">
                    <thead>
                      <tr className="bg-neutral-50 text-left text-neutral-600">
                        <th className="h-9 px-3 font-medium">Ano</th>
                        <th className="h-9 px-3 text-right font-medium">Meses</th>
                        <th className="h-9 px-3 text-right font-medium">Quota</th>
                        <th className="h-9 px-3 text-right font-medium">Acumulada</th>
                        <th className="h-9 px-3 text-right font-medium">Valor líquido</th>
                      </tr>
                    </thead>
                    <tbody>
                      {depreciationSchedule(a.costCents, a.acquisitionDate, a.usefulLifeYears).map((r) => (
                        <tr key={r.year} className={cn("border-t border-neutral-200", r.year === 2026 && "bg-brand-50/50")}>
                          <td className="h-10 px-3 tabular-nums">{r.year}</td>
                          <td className="px-3 text-right tabular-nums">{r.months}</td>
                          <td className="px-3 text-right tabular-nums">{formatKz(r.quotaCents)}</td>
                          <td className="px-3 text-right tabular-nums">{formatKz(r.accumulatedCents)}</td>
                          <td className="px-3 text-right tabular-nums">{formatKz(r.bookValueCents)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-[13px] text-neutral-500">Vida útil e taxa sugeridas: confirmar na tabela legal aplicável.</p>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function MeiosFixos() {
  const { empresa, assets, docs, accounts, balancete } = useEmpresaData();
  const { recordExport } = useStore();
  const [tab, setTab] = useState<Tab>("activos");
  const [year, setYear] = useState(2026);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const suggestions = docs.filter((d) => d.asset && d.asset.decision === null);
  const inUse = assets.filter((a) => a.state === "em_utilizacao");
  const years = [2024, 2025, 2026, 2027];

  const tabs: TabItem<Tab>[] = [
    { value: "activos", label: "Activos", icon: Package01Icon, count: assets.length },
    { value: "depreciacao", label: "Mapa de depreciação", icon: Calculator01Icon },
    { value: "sugestoes", label: "Sugestões do MIURA", icon: TaskAdd01Icon, count: suggestions.length },
  ];

  const totalCost = inUse.reduce((a, x) => a + x.costCents, 0);
  const totalAcc = inUse.reduce((a, x) => a + yearRow(x, year).acc, 0);

  // Conciliação com o balancete (saldos de imobilizado e amortizações acumuladas).
  const recon = balancete
    ? (() => {
        const bal = (pred: (c: string) => boolean) => balancete.lines.filter((l) => pred(l.account)).reduce((a, l) => a + l.debitCents - l.creditCents, 0);
        const costBal = bal((c) => c.startsWith("11."));
        const accBal = -bal((c) => c.startsWith("18."));
        const costMap = inUse.filter((a) => a.acquisitionDate <= balancete.referenceDate).reduce((a, x) => a + x.costCents, 0);
        const accMap = inUse.reduce((a, x) => a + accumulatedUntil(x.costCents, x.acquisitionDate, x.usefulLifeYears, balancete.referenceDate), 0);
        return { costBal, accBal, costMap, accMap, date: balancete.referenceDate };
      })()
    : null;

  async function exportXlsx() {
    setBusy(true);
    try {
      const fileName = `imobilizados-${slug(empresa.name)}-${year}.xlsx`;
      const money = (c: number) => c / 100;
      const meta: [string, string][] = [
        ["Empresa", `${empresa.name} · NIF ${empresa.nif}`],
        ["Exercício", String(year)],
        ["Método", "Quotas constantes (duodécimos no ano de aquisição)"],
      ];
      await downloadXlsx({
        fileName,
        sheets: [
          {
            name: "Activos",
            title: "Mapa de imobilizados",
            meta,
            columns: [
              { header: "Código", key: "codigo", width: 10 },
              { header: "Designação", key: "nome", width: 44 },
              { header: "Data de aquisição", key: "data", width: 14 },
              { header: "Fornecedor", key: "fornecedor", width: 28 },
              { header: "N.º factura", key: "factura", width: 16 },
              { header: "Valor de aquisição", key: "custo", kind: "money", width: 18 },
              { header: "Conta", key: "conta", width: 36 },
              { header: "Vida útil (anos)", key: "vida", kind: "int", width: 10 },
              { header: "Método", key: "metodo", width: 18 },
              { header: "Depreciação acumulada", key: "acumulada", kind: "money", width: 18 },
              { header: "Valor contabilístico", key: "liquido", kind: "money", width: 18 },
              { header: "Localização", key: "local", width: 22 },
              { header: "Estado", key: "estado", width: 14 },
            ],
            rows: assets.map((a) => {
              const r = yearRow(a, year);
              return {
                codigo: a.code,
                nome: a.name,
                data: formatDate(a.acquisitionDate),
                fornecedor: a.supplier,
                factura: a.invoice,
                custo: money(a.costCents),
                conta: accountLabel(accounts, a.account),
                vida: a.usefulLifeYears,
                metodo: "Quotas constantes",
                acumulada: money(r.acc),
                liquido: money(r.book),
                local: a.location || null,
                estado: STATE_LABEL[a.state],
              };
            }),
          },
          {
            name: `Depreciação ${year}`,
            title: `Mapa de depreciação — ${year}`,
            meta,
            columns: [
              { header: "Código", key: "codigo", width: 10 },
              { header: "Designação", key: "nome", width: 44 },
              { header: "Valor de aquisição", key: "custo", kind: "money", width: 18 },
              { header: "Taxa (%)", key: "taxa", width: 9 },
              { header: "Acumulada no início", key: "antes", kind: "money", width: 18 },
              { header: `Quota ${year}`, key: "quota", kind: "money", width: 16 },
              { header: "Acumulada no fim", key: "acumulada", kind: "money", width: 18 },
              { header: "Valor líquido", key: "liquido", kind: "money", width: 18 },
            ],
            rows: inUse.map((a) => {
              const r = yearRow(a, year);
              return { codigo: a.code, nome: a.name, custo: money(a.costCents), taxa: r.rate.toFixed(2).replace(".", ","), antes: money(r.before), quota: money(r.quota), acumulada: money(r.acc), liquido: money(r.book) };
            }),
            totals: {
              nome: "Total",
              custo: money(totalCost),
              quota: money(inUse.reduce((a, x) => a + yearRow(x, year).quota, 0)),
              acumulada: money(totalAcc),
              liquido: money(totalCost - totalAcc),
            },
          },
        ],
      });
      recordExport({ empresaId: empresa.id, map: "meios_fixos", fileName, rows: assets.length, filters: `Exercício ${year}` });
      toast.success("Mapa de imobilizados exportado", { description: fileName });
    } catch {
      toast.error("Não foi possível exportar o mapa.");
    } finally {
      setBusy(false);
    }
  }

  const ok = (a: number, b: number) => Math.abs(a - b) <= TOLERANCE_CENTS;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Valor de aquisição" icon={Package01Icon} value={kzValue(totalCost)} suffix="Kz" hint={`${inUse.length} activos em utilização`} />
        <StatCard label={`Depreciação acumulada ${year}`} icon={Calculator01Icon} value={kzValue(totalAcc)} suffix="Kz" meter={{ value: totalAcc, total: totalCost }} hint="do valor de aquisição" delay={60} />
        <StatCard label="Valor contabilístico" icon={BalanceScaleIcon} value={kzValue(totalCost - totalAcc)} suffix="Kz" hint={`${suggestions.length} sugestões por decidir`} delay={120} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <UnderlineTabs label="Imobilizados" tabs={tabs} value={tab} onChange={setTab} />
        <div className="flex gap-2 pb-2">
          <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
            <SelectTrigger aria-label="Exercício" className="h-10 w-44 text-[14px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="end">
              {years.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  Exercício {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={exportXlsx} disabled={busy} className="h-10">
            <HugeiconsIcon icon={busy ? Loading03Icon : Xls02Icon} size={17} className={cn(busy && "animate-spin")} />
            Exportar .xlsx
          </Button>
        </div>
      </div>

      {tab === "activos" && (
        <Group title="Activos" icon={Package01Icon} count={assets.length} description="clique numa linha para ver o plano de depreciação" bodyClassName="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] border-collapse">
              <thead>
                <tr>
                  {["Código", "Designação", "Aquisição", "Fornecedor / factura", "Valor de aquisição", "Conta", "Vida útil", "Acumulada", "Valor contabilístico", "Localização", "Estado"].map((h, i) => (
                    <th key={h} scope="col" className={cn(th, [4, 6, 7, 8].includes(i) && "text-right")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {assets.length === 0 ? (
                  <EmptyRow cols={11}>Sem activos registados.</EmptyRow>
                ) : (
                  assets.map((a) => {
                    const r = yearRow(a, year);
                    return (
                      <tr key={a.id} className={cn(tr, "cursor-pointer", a.state !== "em_utilizacao" && "text-neutral-500")} onClick={() => setOpen(a.id)}>
                        <td className={cn(td, "tabular-nums")}>{a.code}</td>
                        <td className={cn(td, "max-w-[260px] truncate font-medium")}>{a.name}</td>
                        <td className={cn(td, "tabular-nums")}>{formatDate(a.acquisitionDate)}</td>
                        <td className={cn(td, "max-w-[220px]")}>
                          <span className="block truncate">{a.supplier}</span>
                          <span className="block text-[13px] text-neutral-500">{a.invoice}</span>
                        </td>
                        <td className={cn(td, "text-right tabular-nums")}>{formatKz(a.costCents)}</td>
                        <td className={cn(td, "max-w-[220px] truncate")}>{accountLabel(accounts, a.account)}</td>
                        <td className={cn(td, "text-right tabular-nums")}>{a.usefulLifeYears} anos</td>
                        <td className={cn(td, "text-right tabular-nums")}>{formatKz(r.acc)}</td>
                        <td className={cn(td, "text-right tabular-nums")}>{formatKz(r.book)}</td>
                        <td className={td}>
                          {a.location ? (
                            <span className="inline-flex items-center gap-1.5">
                              <HugeiconsIcon icon={Location01Icon} size={14} className="text-neutral-400" />
                              {a.location}
                            </span>
                          ) : (
                            <span className="text-amber-700">Por indicar</span>
                          )}
                        </td>
                        <td className={td}>
                          <StatusPill tone={STATE_TONE[a.state]}>{STATE_LABEL[a.state]}</StatusPill>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Group>
      )}

      {tab === "depreciacao" && (
        <div className="space-y-5">
          <Group title={`Mapa de depreciação — ${year}`} icon={Calculator01Icon} count={inUse.length} description="activos em utilização" bodyClassName="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse">
                <thead>
                  <tr>
                    {["Activo", "Valor de aquisição", "Taxa", "Acumulada no início", `Quota ${year}`, "Acumulada no fim", "Valor líquido"].map((h, i) => (
                      <th key={h} scope="col" className={cn(th, i > 0 && "text-right")}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {inUse.map((a) => {
                    const r = yearRow(a, year);
                    return (
                      <tr key={a.id} className={tr}>
                        <td className={cn(td, "max-w-[300px] truncate")}>
                          <span className="mr-2 text-neutral-500 tabular-nums">{a.code}</span>
                          {a.name}
                        </td>
                        <td className={cn(td, "text-right tabular-nums")}>{formatKz(a.costCents)}</td>
                        <td className={cn(td, "text-right tabular-nums")}>{r.rate.toFixed(2).replace(".", ",")}%</td>
                        <td className={cn(td, "text-right tabular-nums")}>{formatKz(r.before)}</td>
                        <td className={cn(td, "text-right font-medium tabular-nums")}>{formatKz(r.quota)}</td>
                        <td className={cn(td, "text-right tabular-nums")}>{formatKz(r.acc)}</td>
                        <td className={cn(td, "text-right tabular-nums")}>{formatKz(r.book)}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t border-neutral-300 bg-neutral-50 font-medium">
                    <td className={td}>Total</td>
                    <td className={cn(td, "text-right tabular-nums")}>{formatKz(totalCost)}</td>
                    <td className={td} />
                    <td className={cn(td, "text-right tabular-nums")}>{formatKz(inUse.reduce((s, a) => s + yearRow(a, year).before, 0))}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{formatKz(inUse.reduce((s, a) => s + yearRow(a, year).quota, 0))}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{formatKz(totalAcc)}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{formatKz(totalCost - totalAcc)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Group>

          {recon && (
            <Group title="Conciliação com o balancete" icon={BalanceScaleIcon} description={`saldos a ${formatDate(recon.date)}`} delay={80}>
              <div className="grid divide-y divide-neutral-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                {[
                  { label: "Imobilizações (classe 11)", bal: recon.costBal, map: recon.costMap },
                  { label: "Amortizações acumuladas (18)", bal: recon.accBal, map: recon.accMap },
                ].map((x) => (
                  <div key={x.label} className="space-y-1.5 p-4 text-[14px]">
                    <p className="font-medium">{x.label}</p>
                    <p className="flex justify-between text-neutral-600">
                      Balancete <span className="text-night tabular-nums">{formatKz(x.bal)}</span>
                    </p>
                    <p className="flex justify-between text-neutral-600">
                      Mapa de imobilizados <span className="text-night tabular-nums">{formatKz(x.map)}</span>
                    </p>
                    <p className={cn("pt-1 text-[13px]", ok(x.bal, x.map) ? "text-emerald-700" : "text-amber-700")}>
                      {ok(x.bal, x.map) ? "Concilia (diferença de arredondamento)" : `Diferença de ${formatKz(x.bal - x.map)} — verificar`}
                    </p>
                  </div>
                ))}
              </div>
            </Group>
          )}
        </div>
      )}

      {tab === "sugestoes" && (
        <Group title="Possíveis activos fixos" icon={TaskAdd01Icon} count={suggestions.length} description="identificados durante a classificação" bodyClassName="overflow-hidden">
          {suggestions.length === 0 ? (
            <p className="px-4 py-12 text-center text-[15px] text-neutral-500">Sem sugestões por decidir.</p>
          ) : (
            <ul>
              {suggestions.map((d, i) => (
                <li key={d.id} className={cn("flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center", i > 0 && "border-t border-neutral-200")}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-brand-50 text-brand-700">
                    <HugeiconsIcon icon={Package01Icon} size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-medium">{d.fields.description.value}</p>
                    <p className="mt-0.5 text-[14px] text-neutral-500">
                      {d.fields.issuerName.value} · {d.fields.number.value} · {d.fields.base.value} Kz · sugerido {d.asset!.usefulLifeYears} anos em {d.asset!.account}
                    </p>
                  </div>
                  {d.review === "aprovado" ? (
                    <StatusPill tone="blue">Pronto a decidir</StatusPill>
                  ) : (
                    <StatusPill tone="gray">Aguarda aprovação da factura</StatusPill>
                  )}
                  <Button asChild variant="outline" size="sm" className="h-9">
                    <Link href={`/revisao?doc=${d.id}`}>
                      Abrir factura
                      <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Group>
      )}

      <AssetSheet asset={assets.find((a) => a.id === open) ?? null} onClose={() => setOpen(null)} />
    </div>
  );
}
