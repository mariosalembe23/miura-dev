import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Exportacao } from "@/features/mapas/exportacao";

export const metadata: Metadata = { title: "Exportação" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Exportação" description="Gere os mapas em Excel para lançar no Primavera e consulte o que já foi exportado." />
      <Exportacao />
    </div>
  );
}
