import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { LotesWorkspace } from "@/features/lotes/lotes-workspace";

export const metadata: Metadata = { title: "Carregar documentos" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Carregar documentos" description="Envie um ficheiro, vários ou uma pasta inteira e acompanhe o progresso de cada envio." />
      <LotesWorkspace />
    </div>
  );
}
