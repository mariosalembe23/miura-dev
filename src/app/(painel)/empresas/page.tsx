import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { EmpresasPage } from "@/features/empresas/empresas-page";

export const metadata: Metadata = { title: "Empresas" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Empresas" description="As empresas que acompanha, com o perfil contabilístico e fiscal usado na validação e na classificação." />
      <EmpresasPage />
    </div>
  );
}
