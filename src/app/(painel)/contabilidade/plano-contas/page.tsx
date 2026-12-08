import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { PlanoContas } from "@/features/contabilidade/plano-contas";

export const metadata: Metadata = { title: "Plano de contas" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Plano de contas" description="Contas da empresa, a partir da configuração padrão do PGC." />
      <PlanoContas />
    </div>
  );
}
