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
import { EXPORT_MAP_LABEL } from "@/features/dados/types";
import { cn } from "@/lib/utils";

export function Exportacao() {
  const { docs, assets, exports } = useEmpresaData();
  const of = (k: "compras" | "vendas") => docs.filter((d) => d.kind === k);
  const approvedOf = (list: typeof docs) => list.filter((d) => d.review === "aprovado").length;
  const docsMeta = (list: typeof docs) => ({ meta: `${approvedOf(list)} de ${list.length} documentos aprovados`, warn: approvedOf(list) < list.length });
  const cards = [
    {
      href: "/documentos/carregar#mapa-lancamento",
      icon: Note01Icon,
      title: "Mapa de lançamento",
      text: "Diário, documento, data e n.º da factura, com as contas a débito e a crédito de cada operação.",
      ...docsMeta(docs),
    },
    { href: "/mapas/receitas", icon: ArrowUpRight01Icon, title: "Mapa de receitas", text: "Uma linha por factura de venda, com contas, diário e situação fiscal.", ...docsMeta(of("vendas")) },
    { href: "/mapas/despesas", icon: ArrowDownLeft01Icon, title: "Mapa de despesas", text: "Uma linha por factura de compra, com contas, diário e situação fiscal.", ...docsMeta(of("compras")) },
    { href: "/mapas/fornecedores", icon: DeliveryTruck01Icon, title: "Mapa de fornecedores", text: "Valores facturados por fornecedor no período.", meta: `${of("compras").length} facturas de compra`, warn: false },
    { href: "/mapas/clientes", icon: UserMultipleIcon, title: "Mapa de clientes", text: "Valores facturados por cliente no período.", meta: `${of("vendas").length} facturas de venda`, warn: false },
    {
      href: "/mapas/imobilizados",
      icon: Calculator01Icon,
      title: "Mapa de imobilizados",
      text: "Activos aprovados, com depreciação acumulada e valor contabilístico por exercício.",
      meta: `${assets.length} activos registados`,
      warn: false,
    },
    {
      href: "/demonstracoes/balancete",
      icon: Analytics01Icon,
      title: "Balancete processado",
      text: "Saldos iniciais confirmados mais os movimentos dos documentos aprovados.",
      meta: `${approvedOf(docs)} documentos aprovados entram nos movimentos`,
      warn: false,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((c, i) => (
          <div key={c.href} className="intro flex flex-col rounded-[16px] border border-neutral-200 bg-surface p-5" style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>
            <span className="grid size-11 place-items-center rounded-[12px] bg-brand-50 text-brand-700">
              <HugeiconsIcon icon={c.icon} size={21} />
            </span>
            <h2 className="mt-4 text-[18px] font-medium">{c.title}</h2>
            <p className="mt-1 flex-1 text-[15px] text-neutral-500">{c.text}</p>
            <p className={cn("mt-4 text-[14px]", c.warn ? "text-amber-700" : "text-neutral-600")}>{c.meta}</p>
            <div className="mt-4 flex gap-2">
              <Button asChild>
                <Link href={c.href}>
                  <HugeiconsIcon icon={Xls02Icon} size={17} />
                  Filtrar e exportar
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href={c.href}>
                  Ver mapa
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                </Link>
              </Button>
            </div>
          </div>
        ))}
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
