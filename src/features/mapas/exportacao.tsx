"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Calculator01Icon, Clock01Icon, Invoice03Icon, Xls02Icon } from "@hugeicons/core-free-icons";
import { EmptyRow, Group, Th, td, tr } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { useEmpresaData } from "@/features/dados/store";
import { formatDateTime } from "@/features/dados/ui";
import { cn } from "@/lib/utils";

export function Exportacao() {
  const { docs, assets, exports } = useEmpresaData();
  const approved = docs.filter((d) => d.review === "aprovado").length;
  const cards = [
    {
      href: "/mapas/receitas-despesas",
      icon: Invoice03Icon,
      title: "Mapa de receitas e despesas",
      text: "Uma linha por documento, com diário, contas a débito e a crédito e situação fiscal.",
      meta: `${approved} de ${docs.length} documentos aprovados`,
      warn: approved < docs.length,
    },
    {
      href: "/mapas/meios-fixos",
      icon: Calculator01Icon,
      title: "Mapa de meios fixos",
      text: "Activos aprovados, com depreciação acumulada e valor contabilístico por exercício.",
      meta: `${assets.length} activos registados`,
      warn: false,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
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
                    <td className={td}>{x.map === "receitas_despesas" ? "Receitas e despesas" : "Meios fixos"}</td>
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
