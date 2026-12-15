import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { MapTabs } from "@/features/mapas/map-tabs";
import { ReceitasDespesas } from "@/features/mapas/receitas-despesas";

export const metadata: Metadata = { title: "Mapa de receitas" };

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Mapa de receitas" description="Uma linha por factura de venda, com contas, diário e situação fiscal, pronta para lançar no Primavera." />
      <MapTabs />
      <ReceitasDespesas fixedKind="vendas" />
    </div>
  );
}
