"use client";

import { toast } from "sonner";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { NewBatchForm } from "./new-batch-form";
import { BatchesTable } from "./batches-table";
import { ProcessingTable } from "./processing-table";
import { BatchStats } from "./batch-stats";
import { EntryMap } from "./entry-map";

export function LotesWorkspace({ footer, showForm = true }: { footer?: React.ReactNode; showForm?: boolean }) {
  const { createBatch, highlightBatchId, confirmPeriod } = useStore();
  const { empresa, batches, periodOf } = useEmpresaData();

  return (
    <div className="space-y-6">
      <BatchStats batches={batches} />
      {showForm && <NewBatchForm onCreated={createBatch} />}
      <ProcessingTable batches={batches} />
      <EntryMap />
      <BatchesTable
        batches={batches}
        empresaName={empresa.name}
        highlightId={highlightBatchId}
        periodOf={periodOf}
        onConfirmPeriod={(b, p) => {
          confirmPeriod(b.id, p);
          toast.success(`Período de ${b.code} confirmado`);
        }}
      />
      {footer}
    </div>
  );
}
