import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Diarios } from "@/features/contabilidade/diarios";

export const metadata: Metadata = { title: "Diários e documentos" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Diários e documentos" description="Os diários do Primavera e, para cada um, os tipos de documento que lhe pertencem." />
      <Diarios />
    </div>
  );
}
