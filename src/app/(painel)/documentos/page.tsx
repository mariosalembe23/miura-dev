import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckListIcon, Upload04Icon } from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { DocumentsTable } from "@/features/documentos/documents-table";

export const metadata: Metadata = { title: "Documentos" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Todos os documentos"
        description="Cada factura lida pelo MIURA, com o resultado da validação e o estado da revisão."
        actions={
          <>
            <Button asChild variant="outline" size="lg">
              <Link href="/documentos/carregar">
                <HugeiconsIcon icon={Upload04Icon} size={18} />
                Carregar
              </Link>
            </Button>
            <Button asChild size="lg">
              <Link href="/revisao">
                <HugeiconsIcon icon={CheckListIcon} size={18} />
                Rever pendentes
              </Link>
            </Button>
          </>
        }
      />
      <Suspense>
        <DocumentsTable />
      </Suspense>
    </div>
  );
}
