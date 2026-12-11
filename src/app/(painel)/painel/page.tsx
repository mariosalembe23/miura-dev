import type { Metadata } from "next";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckListIcon, Upload04Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Faq } from "@/features/painel/faq";
import { Overview } from "@/features/painel/overview";

export const metadata: Metadata = { title: "Painel" };

export default function PainelPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Painel de trabalho"
        description="O estado do trabalho da empresa, do carregamento dos documentos à exportação dos mapas."
        actions={
          <>
            <Button asChild variant="outline" size="lg">
              <Link href="/documentos/carregar">
                <HugeiconsIcon icon={Upload04Icon} size={18} />
                Carregar documentos
              </Link>
            </Button>
            <Button asChild size="lg">
              <Link href="/revisao">
                <HugeiconsIcon icon={CheckListIcon} size={18} />
                Rever documentos
              </Link>
            </Button>
          </>
        }
      />
      <Overview />
      <Faq />
    </div>
  );
}
