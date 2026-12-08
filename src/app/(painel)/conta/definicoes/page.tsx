import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Definicoes } from "@/features/conta/definicoes";

export const metadata: Metadata = { title: "Definições" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Definições" description="Aparência, preferências de trabalho e formatos." />
      <Definicoes />
    </div>
  );
}
