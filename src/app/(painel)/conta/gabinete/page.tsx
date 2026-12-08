import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Gabinete } from "@/features/conta/gabinete";

export const metadata: Metadata = { title: "Gabinete e acessos" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Gabinete e acessos" description="Quem trabalha no gabinete e a que empresas tem acesso." />
      <Gabinete />
    </div>
  );
}
