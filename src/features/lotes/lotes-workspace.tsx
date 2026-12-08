"use client";

import { useEmpresaData, useStore } from "@/features/dados/store";
import { NewBatchForm } from "./new-batch-form";
import { BatchesTable } from "./batches-table";
import { ProcessingTable } from "./processing-table";
import { BatchStats } from "./batch-stats";

export function LotesWorkspace({ footer, showForm = true }: { footer?: React.ReactNode; showForm?: boolean }) {
  const { createBatch, highlightBatchId } = useStore();
  const { empresa, batches } = useEmpresaData();

  return (
    <div className="space-y-6">
      <BatchStats batches={batches} />
      {showForm && <NewBatchForm onCreated={createBatch} />}
      <ProcessingTable batches={batches} />
      <BatchesTable batches={batches} empresaName={empresa.name} highlightId={highlightBatchId} />
      {footer}
    </div>
  );
}
