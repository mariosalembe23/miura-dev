import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Subscricao } from "@/features/conta/subscricao";

export const metadata: Metadata = { title: "Subscrição e pagamentos" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Subscrição e pagamentos" description="O plano do MIURA, a utilização do mês, a forma de pagamento e os pagamentos feitos." />
      <Subscricao />
    </div>
  );
}
