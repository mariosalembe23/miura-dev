import { CheckListIcon, File02Icon, Loading03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { StatCard } from "@/components/kit";
import type { Batch } from "./types";

const fmt = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export function BatchStats({ batches }: { batches: Batch[] }) {
  const sum = (pred: (b: Batch) => boolean) => batches.filter(pred).reduce((acc, b) => acc + b.documentCount, 0);
  const total = sum(() => true);
  const processing = sum((b) => b.status === "a_processar" || b.status === "em_fila");
  const review = sum((b) => b.status === "em_revisao");
  const done = sum((b) => b.status === "concluido");

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Documentos carregados" icon={File02Icon} value={fmt(total)} hint={`em ${batches.length} ${batches.length === 1 ? "envio" : "envios"}`} delay={60} />
      <StatCard label="Em processamento" icon={Loading03Icon} value={fmt(processing)} meter={{ value: processing, total }} hint="leitura, validação e classificação" delay={110} />
      <StatCard label="A aguardar revisão" icon={CheckListIcon} value={fmt(review)} meter={{ value: review, total }} hint="precisam da sua aprovação" delay={160} />
      <StatCard label="Aprovados" icon={Tick02Icon} value={fmt(done)} meter={{ value: done, total }} hint="prontos para exportar" delay={210} />
    </div>
  );
}
