import { HelpCircleIcon } from "@hugeicons/core-free-icons";
import { Group } from "@/components/kit";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQ = [
  {
    q: "Posso carregar ficheiros soltos ou só pastas?",
    a: "As duas coisas: um ficheiro, vários ou uma pasta inteira. Nas pastas, use a estrutura empresa / ano / tipo, por exemplo Kianda/2026/compras e Kianda/2026/vendas. O MIURA identifica o tipo pelo nome da subpasta.",
  },
  {
    q: "Que formatos são aceites?",
    a: "PDF (incluindo PDF com várias facturas), JPG, JPEG e PNG, também documentos digitalizados. O balancete pode ser XLSX, XLS, CSV ou PDF.",
  },
  {
    q: "Porque preciso do balancete?",
    a: "O balancete do dia anterior ao início do período define os saldos iniciais. Carrega-se uma vez por período, na página Balancete inicial. Antes de ser aceite, verificamos que o total devedor é igual ao total credor e que as contas existem no plano da empresa.",
  },
  {
    q: "O que significa “requer revisão”?",
    a: "A factura tem um problema que precisa da sua análise: um campo em falta, um valor incoerente ou uma conta sugerida que não existe no plano. Nada é inventado nem aprovado sem si.",
  },
  {
    q: "E se enviar a mesma factura duas vezes?",
    a: "Detectamos duplicados pelo conteúdo do ficheiro e pela combinação NIF do emitente + número + data. Os duplicados ficam assinalados para decidir.",
  },
  {
    q: "Como lanço os mapas no Primavera?",
    a: "Depois de aprovar as linhas, exporte o mapa de receitas e despesas ou o de meios fixos em Excel (.xlsx) a partir de Exportação.",
  },
];

function Column({ items, offset }: { items: typeof FAQ; offset: number }) {
  return (
    <Accordion type="single" collapsible defaultValue={offset === 0 ? "faq-0" : undefined} className="px-5">
      {items.map((item, i) => (
        <AccordionItem key={item.q} value={`faq-${i + offset}`} className="border-neutral-100">
          <AccordionTrigger className="py-4 hover:no-underline">{item.q}</AccordionTrigger>
          <AccordionContent className="pb-4 leading-relaxed text-neutral-600">{item.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function Faq() {
  const half = Math.ceil(FAQ.length / 2);
  return (
    <Group title="Perguntas frequentes" icon={HelpCircleIcon} delay={280}>
      <div className="grid md:grid-cols-2 md:divide-x md:divide-neutral-100">
        <Column items={FAQ.slice(0, half)} offset={0} />
        <Column items={FAQ.slice(half)} offset={half} />
      </div>
    </Group>
  );
}
