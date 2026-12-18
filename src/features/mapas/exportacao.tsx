"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Analytics01Icon,
  ArrowDownLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Calculator01Icon,
  Clock01Icon,
  DeliveryTruck01Icon,
  Note01Icon,
  UserMultipleIcon,
  Xls02Icon,
} from "@hugeicons/core-free-icons";
import { EmptyRow, Group, Th, td, tr } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { useEmpresaData } from "@/features/dados/store";
import { formatDateTime } from "@/features/dados/ui";
import { EXPORT_MAP_LABEL, type ExportMap } from "@/features/dados/types";
import { cn } from "@/lib/utils";
import { formatDateTimeLong } from "@/lib/format";

type IconSvg = typeof Note01Icon;

export function Exportacao() {
  const { docs, assets, exports } = useEmpresaData();
  const of = (k: "compras" | "vendas") => docs.filter((d) => d.kind === k);
  const approvedOf = (list: typeof docs) => list.filter((d) => d.review === "aprovado").length;
  const docsMeta = (list: typeof docs) => ({ meta: `${approvedOf(list)} de ${list.length} documentos aprovados`, warn: approvedOf(list) < list.length });
  const lastOf = (map: ExportMap) => exports.filter((x) => x.map === map).sort((a, b) => b.at.localeCompare(a.at))[0];
  const cards: { href: string; map: ExportMap; icon: IconSvg; title: string; meta: string; warn: boolean; tags: string[] }[] = [
    { href: "/documentos/carregar#mapa-lancamento", map: "lancamentos", icon: Note01Icon, title: "Mapa de lançamento", tags: ["Diário", "Documento", "Débito / crédito"], ...docsMeta(docs) },
    { href: "/mapas/receitas", map: "receitas", icon: ArrowUpRight01Icon, title: "Mapa de receitas", tags: ["Vendas", "Contas", "Situação fiscal"], ...docsMeta(of("vendas")) },
    { href: "/mapas/despesas", map: "despesas", icon: ArrowDownLeft01Icon, title: "Mapa de despesas", tags: ["Compras", "Contas", "Situação fiscal"], ...docsMeta(of("compras")) },
    { href: "/mapas/fornecedores", map: "fornecedores", icon: DeliveryTruck01Icon, title: "Mapa de fornecedores", tags: ["N.º conta", "NIF", "Facturado"], meta: `${of("compras").length} facturas de compra`, warn: false },
    { href: "/mapas/clientes", map: "clientes", icon: UserMultipleIcon, title: "Mapa de clientes", tags: ["N.º conta", "NIF", "Facturado"], meta: `${of("vendas").length} facturas de venda`, warn: false },
    { href: "/mapas/imobilizados", map: "meios_fixos", icon: Calculator01Icon, title: "Mapa de imobilizados", tags: ["Activos", "Depreciação", "Valor líquido"], meta: `${assets.length} activos registados`, warn: false },
    { href: "/demonstracoes/balancete", map: "balancete", icon: Analytics01Icon, title: "Balancete processado", tags: ["Saldos iniciais", "Movimentos"], meta: `${approvedOf(docs)} documentos aprovados nos movimentos`, warn: false },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((c, i) => {
          const last = lastOf(c.map);
          return (
            <div
              key={c.href}
              className="intro group flex flex-col rounded-[16px] border border-neutral-200 bg-neutral-50 p-1.5 transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5"
              style={{ "--d": `${i * 60}ms` } as React.CSSProperties}
            >
              <div className="flex flex-1 flex-col rounded-[14px] border border-neutral-200 bg-surface p-5 shadow-sm shadow-black/[0.03]">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-10 place-items-center rounded-[10px] border border-neutral-200 bg-neutral-50 text-neutral-500">
                    <HugeiconsIcon icon={c.icon} size={19} />
                  </span>
                  <span className="inline-flex h-6 items-center gap-1.5 rounded-[6px] border border-neutral-200 px-2 text-[12px] font-medium text-neutral-600">
                    <HugeiconsIcon icon={Xls02Icon} size={14} className="text-neutral-400" />
                    .xlsx
                  </span>
                </div>
                <h2 className="mt-4 text-[18px] font-semibold tracking-tight">{c.title}</h2>
                <p className={cn("mt-0.5 text-[15px] tabular-nums", c.warn ? "text-amber-700" : "text-neutral-500")}>{c.meta}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {c.tags.map((t) => (
                    <span key={t} className="inline-flex h-6 items-center rounded-[6px] border border-neutral-200 bg-surface px-2 text-[11px] font-semibold tracking-wide text-neutral-600 uppercase">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-auto flex gap-2 pt-5">
                  <Button asChild size="sm">
                    <Link href={c.href}>Filtrar e exportar</Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link href={c.href}>
                      Ver mapa
                      <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
                    </Link>
                  </Button>
                </div>
              </div>
              <p className="px-3 pt-2.5 pb-1.5 text-center text-[11px] font-semibold tracking-[0.08em] text-neutral-400 uppercase tabular-nums">
                {last ? `Última exportação · ${formatDateTimeLong(last.at)}` : "Ainda não exportado"}
              </p>
            </div>
          );
        })}
      </div>

      <p className="intro rounded-[12px] border border-neutral-200 bg-neutral-50 px-4 py-3 text-[14px] text-neutral-600" style={{ "--d": "140ms" } as React.CSSProperties}>
        Os ficheiros .xlsx seguem as colunas do mapa e servem de apoio ao lançamento no Primavera. A exportação em PDF e a importação directa no Primavera chegam
        em fases seguintes.
      </p>

      <Group title="Exportações anteriores" icon={Clock01Icon} count={exports.length} delay={200} bodyClassName="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr>
                <Th icon={Xls02Icon}>Ficheiro</Th>
                <Th>Mapa</Th>
                <Th>Filtros</Th>
                <Th className="text-right">Linhas</Th>
                <Th>Exportado por</Th>
                <Th icon={Clock01Icon}>Data</Th>
              </tr>
            </thead>
            <tbody>
              {exports.length === 0 ? (
                <EmptyRow cols={6}>Ainda não exportou nenhum mapa.</EmptyRow>
              ) : (
                exports.map((x) => (
                  <tr key={x.id} className={tr}>
                    <td className={cn(td, "font-medium")}>{x.fileName}</td>
                    <td className={td}>{EXPORT_MAP_LABEL[x.map]}</td>
                    <td className={cn(td, "text-neutral-600")}>{x.filters}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{x.rows}</td>
                    <td className={td}>{x.user}</td>
                    <td className={cn(td, "text-neutral-600 tabular-nums")}>{formatDateTime(x.at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Group>
    </div>
  );
}
