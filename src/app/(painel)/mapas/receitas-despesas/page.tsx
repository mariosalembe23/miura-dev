import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { ReceitasDespesas } from "@/features/mapas/receitas-despesas";

export const metadata: Metadata = { title: "Receitas e despesas" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Receitas e despesas"
        description="Uma linha por documento, com contas, diário e situação fiscal, pronta para lançar no Primavera."
      />
      <ReceitasDespesas />
    </div>
  );
}
