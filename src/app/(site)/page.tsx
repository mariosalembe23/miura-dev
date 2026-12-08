import type { Metadata } from "next";
import { SiteHome } from "@/features/site/home";

export const metadata: Metadata = {
  title: { absolute: "MIURA · IA para contabilistas angolanos" },
  description:
    "O MIURA lê, valida e classifica as facturas de compras e vendas. O contabilista revê, corrige e aprova, e exporta os mapas prontos para o Primavera.",
};

export default function Page() {
  return <SiteHome />;
}
