import type { Metadata } from "next";
import { PageHeader } from "@/components/kit";
import { Perfil } from "@/features/conta/perfil";

export const metadata: Metadata = { title: "O meu perfil" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="O meu perfil" description="Os seus dados, a palavra-passe e as sessões abertas." />
      <Perfil />
    </div>
  );
}
