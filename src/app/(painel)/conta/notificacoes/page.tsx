import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Notificacoes } from "@/features/conta/notificacoes";

export const metadata: Metadata = { title: "Notificações" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Notificações" description="Escolha quando e onde quer ser avisado." />
      <Notificacoes />
    </div>
  );
}
