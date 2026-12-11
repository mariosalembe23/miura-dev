import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, File02Icon, Folder01Icon, Layers01Icon, Loading03Icon, Task01Icon } from "@hugeicons/core-free-icons";
import { DotPill, Group, Progress, Th, td, tr } from "@/components/kit";
import { cn } from "@/lib/utils";
import { KIND_COLOR } from "./status";
import { BATCH_KIND_LABEL, PIPELINE_STEPS, pipelineStep, type Batch } from "./types";

function Steps({ current, queued }: { current: number; queued: boolean }) {
  return (
    <span className="flex items-center gap-1" aria-label={queued ? "Em fila" : `Etapa ${current + 1} de ${PIPELINE_STEPS.length}`}>
      {PIPELINE_STEPS.map((s, i) => (
        <span
          key={s.key}
          title={s.label}
          className={cn(
            "h-1.5 w-5 rounded-full transition-colors duration-500",
            queued ? "bg-neutral-200" : i < current ? "bg-brand-600" : i === current ? "animate-pulse bg-brand-300" : "bg-neutral-200",
          )}
        />
      ))}
    </span>
  );
}

export function ProcessingTable({ batches }: { batches: Batch[] }) {
  const active = batches.filter((b) => b.status === "a_processar" || b.status === "em_fila");
  if (active.length === 0) return null;

  return (
    <Group
      title="Em processamento"
      icon={Loading03Icon}
      count={active.length}
      description="corre em segundo plano, pode continuar a trabalhar"
      delay={160}
      bodyClassName="overflow-x-auto"
    >
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr>
            <Th icon={Folder01Icon}>Envio</Th>
            <Th icon={Layers01Icon}>Tipo</Th>
            <Th icon={Task01Icon}>Etapa</Th>
            <Th icon={Loading03Icon}>Progresso</Th>
            <Th icon={File02Icon} className="text-right">Documentos</Th>
          </tr>
        </thead>
        <tbody>
          {active.map((b) => {
            const queued = b.status === "em_fila";
            const progress = queued ? 0 : (b.progress ?? 0);
            const step = pipelineStep(progress);
            const processed = Math.round((progress / 100) * b.documentCount);
            return (
              <tr key={b.id} className={tr}>
                <td className={cn(td, "font-medium")}>{b.code}</td>
                <td className={td}>
                  <DotPill color={KIND_COLOR[b.kind]}>{BATCH_KIND_LABEL[b.kind]}</DotPill>
                </td>
                <td className={td}>
                  <span className="flex items-center gap-3">
                    <Steps current={step} queued={queued} />
                    <span className="text-[14px] text-neutral-600">{queued ? "Em fila" : PIPELINE_STEPS[step].label}</span>
                  </span>
                </td>
                <td className={td}>
                  {queued ? (
                    <span className="relative block h-1.5 w-20 overflow-hidden rounded-full bg-neutral-100">
                      <span className="indeterminate absolute inset-y-0 w-1/3 rounded-full bg-neutral-400" />
                    </span>
                  ) : (
                    <Progress value={progress} />
                  )}
                </td>
                <td className={cn(td, "text-right tabular-nums")}>
                  {processed}
                  <span className="text-neutral-400"> / {b.documentCount}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 border-t border-neutral-200 px-4 py-2.5 text-[13px] text-neutral-500">
        <HugeiconsIcon icon={Layers01Icon} size={14} />
        Etapas:
        {PIPELINE_STEPS.map((s, i) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            {i > 0 && <HugeiconsIcon icon={ArrowRight01Icon} size={13} className="shrink-0 text-neutral-400" />}
            {s.label}
          </span>
        ))}
      </p>
    </Group>
  );
}
