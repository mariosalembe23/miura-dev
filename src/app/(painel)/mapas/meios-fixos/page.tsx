import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { MeiosFixos } from "@/features/mapas/meios-fixos";

export const metadata: Metadata = { title: "Meios fixos" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Meios fixos"
        description="Activos aprovados, depreciação por exercício e conciliação com o balancete. Cada activo abre a factura de origem."
      />
      <MeiosFixos />
    </div>
  );
}
