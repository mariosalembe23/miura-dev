import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { MapTabs } from "@/features/mapas/map-tabs";
import { PartyMap } from "@/features/mapas/party-map";

export const metadata: Metadata = { title: "Mapa de fornecedores" };

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Mapa de fornecedores" description="Valores facturados por fornecedor no período, a partir das facturas de compra lidas." />
      <MapTabs />
      <PartyMap kind="compras" />
    </div>
  );
}
