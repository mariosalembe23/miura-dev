import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { MapTabs } from "@/features/mapas/map-tabs";
import { MeiosFixos } from "@/features/mapas/meios-fixos";

export const metadata: Metadata = { title: "Mapa de imobilizados" };

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Mapa de imobilizados" description="Activos aprovados, depreciação por exercício e conciliação com o balancete. Cada activo abre a factura de origem." />
      <MapTabs />
      <MeiosFixos />
    </div>
  );
}
