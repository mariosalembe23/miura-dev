import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/kit";
import { ReviewWorkspace } from "@/features/revisao/review-workspace";

export const metadata: Metadata = { title: "Revisão" };

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Revisão de documentos"
        description="Compare a factura com o que o MIURA leu, corrija o que for preciso e aprove. Nada é aprovado sem si."
      />
      <Suspense fallback={<div className="h-[600px] animate-pulse rounded-[16px] bg-neutral-100" />}>
        <ReviewWorkspace />
      </Suspense>
    </div>
  );
}
