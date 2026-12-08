import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Diarios } from "@/features/contabilidade/diarios";

export const metadata: Metadata = { title: "Diários" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Diários" description="Diários usados na classificação, iguais aos do Primavera." />
      <Diarios />
    </div>
  );
}
