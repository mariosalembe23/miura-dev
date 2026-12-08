import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Ajuda } from "@/features/conta/ajuda";

export const metadata: Metadata = { title: "Ajuda e suporte" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Ajuda e suporte" description="Fale com a equipa do MIURA, consulte os atalhos e as perguntas frequentes." />
      <Ajuda />
    </div>
  );
}
