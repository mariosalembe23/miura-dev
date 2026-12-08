import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { LotesWorkspace } from "@/features/lotes/lotes-workspace";

export const metadata: Metadata = { title: "Lotes" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Lotes" description="Cada envio de documentos, com o período, o balancete e o progresso do processamento." />
      <LotesWorkspace />
    </div>
  );
}
