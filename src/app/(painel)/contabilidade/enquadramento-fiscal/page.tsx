import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { EnquadramentoFiscal } from "@/features/empresas/enquadramento-fiscal";

export const metadata: Metadata = { title: "Enquadramento fiscal" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Enquadramento fiscal" description="Regime do IVA e do Imposto Industrial, com a data a partir da qual cada alteração se aplica." />
      <EnquadramentoFiscal />
    </div>
  );
}
