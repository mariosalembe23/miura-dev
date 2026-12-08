import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Balancete } from "@/features/contabilidade/balancete";

export const metadata: Metadata = { title: "Balancete" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Balancete e saldos iniciais"
        description="O balancete da data imediatamente anterior ao período é validado e, depois de confirmado, dá os saldos iniciais."
      />
      <Balancete />
    </div>
  );
}
