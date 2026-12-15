import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { MapTabs } from "@/features/mapas/map-tabs";
import { PartyMap } from "@/features/mapas/party-map";

export const metadata: Metadata = { title: "Mapa de clientes" };

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Mapa de clientes" description="Valores facturados por cliente no período, a partir das facturas de venda lidas." />
      <MapTabs />
      <PartyMap kind="vendas" />
    </div>
  );
}
