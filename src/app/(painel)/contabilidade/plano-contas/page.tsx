import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { PlanoContas } from "@/features/contabilidade/plano-contas";

export const metadata: Metadata = { title: "Plano de contas" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Plano de contas" description="O plano de contas da empresa no Primavera, com os mesmos códigos." />
      <PlanoContas />
    </div>
  );
}
