import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { BalanceteProcessado } from "@/features/demonstracoes/balancete-processado";

export const metadata: Metadata = { title: "Balancete processado" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Balancete processado"
        description="Demonstrações financeiras: neste MVP, o balancete com os saldos iniciais confirmados e os movimentos dos documentos aprovados."
      />
      <BalanceteProcessado />
    </div>
  );
}
