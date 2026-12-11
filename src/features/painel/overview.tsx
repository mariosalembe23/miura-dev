"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  ArrowRight01Icon,
  Clock01Icon,
  MultiplicationSignCircleIcon,
  File02Icon,
  TickDouble02Icon,
} from "@hugeicons/core-free-icons";
import { Group, StatCard } from "@/components/kit";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { validationFor } from "@/features/dados/derive";
import { formatDateTime } from "@/features/dados/ui";
import { ProcessingTable } from "@/features/lotes/processing-table";
import { overallStatus } from "@/lib/rules/validation";
import { cn } from "@/lib/utils";

export function Overview() {
  const { empresa, docs, batches, ctxFor } = useEmpresaData();
  const { history } = useStore();

  const rows = docs.map((d) => {
    const results = validationFor(d, ctxFor(d));
    return { d, results, status: overallStatus(results) };
  });
  const by = (s: string) => rows.filter((r) => r.status === s).length;
  const approved = docs.filter((d) => d.review === "aprovado").length;
  const processing = batches.filter((b) => b.status === "a_processar" || b.status === "em_fila").length;
  const attention = rows.filter((r) => r.status !== "conforme" && r.d.review !== "aprovado").slice(0, 6);
  const docIds = new Set(docs.map((d) => d.id));
  const recent = [...history].filter((h) => docIds.has(h.entityId) || h.entityId === empresa.id).slice(-6).reverse();



  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Documentos no período" icon={File02Icon} value={docs.length} hint={`${batches.length} ${batches.length === 1 ? "envio" : "envios"} · ${processing} em processamento`} />
        <StatCard label="Requer revisão" icon={Alert02Icon} value={by("requer_revisao")} meter={{ value: by("requer_revisao"), total: docs.length }} hint={`${by("conforme")} conformes`} delay={50} />
        <StatCard label="Não conformes" icon={MultiplicationSignCircleIcon} value={by("nao_conforme")} meter={{ value: by("nao_conforme"), total: docs.length }} hint="ficam fora dos mapas" delay={100} />
        <StatCard label="Aprovados" icon={TickDouble02Icon} value={approved} meter={{ value: approved, total: docs.length }} hint={`${docs.length - approved} por aprovar`} delay={150} />
      </div>

      <ProcessingTable batches={batches} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Group
          title="Precisa de atenção"
          icon={Alert02Icon}
          count={attention.length}
          delay={200}
          action={
            <Link href="/revisao" className="inline-flex items-center gap-1 text-[14px] text-brand-700 hover:underline">
              Abrir revisão <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
            </Link>
          }
          bodyClassName="overflow-hidden"
        >
          {attention.length === 0 ? (
            <p className="px-4 py-10 text-center text-[15px] text-neutral-500">Tudo em ordem.</p>
          ) : (
            <ul>
              {attention.map(({ d, results, status }, i) => {
                const first = results.find((r) => r.status === status)!;
                return (
                  <li key={d.id} className={cn(i > 0 && "border-t border-neutral-200")}>
                    <Link href={`/revisao?doc=${d.id}`} className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-neutral-50">
                      <HugeiconsIcon
                        icon={status === "nao_conforme" ? MultiplicationSignCircleIcon : Alert02Icon}
                        size={18}
                        className={cn("mt-0.5 shrink-0", status === "nao_conforme" ? "text-red-600" : "text-amber-600")}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px]">
                          <span className="font-medium">{d.fields.number.value}</span> · {d.fields.issuerName.value}
                        </span>
                        <span className="block truncate text-[14px] text-neutral-500">{first.reason}</span>
                      </span>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={16} className="mt-1 shrink-0 text-neutral-400" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Group>

        <Group title="Actividade recente" icon={Clock01Icon} delay={260}>
          {recent.length === 0 ? (
            <p className="px-4 py-10 text-center text-[15px] text-neutral-500">Sem actividade.</p>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {recent.map((h) => (
                <li key={h.id} className="px-4 py-3 text-[14px]">
                  <p className="flex min-w-0 items-center gap-1.5">
                    <span className="shrink-0 font-medium">{h.field}</span>
                    <HugeiconsIcon icon={ArrowRight01Icon} size={14} className="shrink-0 text-neutral-400" />
                    <span className="truncate">{h.after}</span>
                  </p>
                  <p className="mt-0.5 text-[13px] text-neutral-400">
                    {h.user} · {formatDateTime(h.at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Group>
      </div>
    </div>
  );
}
