import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Balancete } from "@/features/contabilidade/balancete";

export const metadata: Metadata = { title: "Balancete inicial" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Balancete inicial"
        description="É o primeiro a enviar: o balancete do dia anterior ao período. Depois de validado e confirmado, dá os saldos iniciais."
      />
      <Balancete />
    </div>
  );
}
