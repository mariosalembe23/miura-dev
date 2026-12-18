"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Analytics01Icon, Loading03Icon, Xls02Icon } from "@hugeicons/core-free-icons";
import { EmptyRow, Group, td, th, tr } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { docDate, entryFor } from "@/features/dados/derive";
import { compareAccounts } from "@/features/dados/plano-pgc";
import { downloadXlsx, slug } from "@/lib/export/download";
import { trialBalance, trialBalanceTotals } from "@/lib/rules/trial-balance";
import { formatDate, formatKz, formatDateLong } from "@/lib/format";
import { cn } from "@/lib/utils";

const money = (c: number) => (c ? formatKz(c).replace(/ Kz$/, "") : "");

/**
 * Balancete processado: saldos iniciais do último balancete confirmado + movimentos dos
 * documentos aprovados com data posterior. Só cobre o que passou pelo MIURA.
 */
export function BalanceteProcessado() {
  const { empresa, accounts, docs, balancetes, ctxFor } = useEmpresaData();
  const { recordExport } = useStore();
  const [busy, setBusy] = useState(false);

  const opening = balancetes.find((b) => b.confirmedAt && !b.awaitingRead) ?? null;
  const unconfirmed = !opening ? balancetes.find((b) => !b.awaitingRead && !b.confirmedAt) : undefined;
  const after = opening?.referenceDate ?? "";
  const approved = docs.filter((d) => d.review === "aprovado" && (docDate(d) ?? "") > after);
  const pending = docs.filter((d) => d.review !== "aprovado" && (docDate(d) ?? "") > after).length;
  const lines = trialBalance(opening?.lines ?? [], approved.flatMap((d) => entryFor(d, ctxFor(d).ivaRegime))).sort((a, b) => compareAccounts(a.account, b.account));
  const t = trialBalanceTotals(lines);
  const name = (code: string) => accounts.find((a) => a.code === code)?.name ?? opening?.lines.find((l) => l.account === code)?.name ?? "Conta fora do plano";
  const balanced = t.debitCents === t.creditCents && t.debitBalanceCents === t.creditBalanceCents;
  const lastDate = approved.map(docDate).filter(Boolean).sort().at(-1) ?? null;

  async function exportXlsx() {
    setBusy(true);
    try {
      const fileName = `balancete-${slug(empresa.name)}-${(lastDate ?? after ?? "").slice(0, 7) || "actual"}.xlsx`;
      const m = (c: number) => c / 100;
      await downloadXlsx({
        fileName,
        sheets: [
          {
            name: "Balancete",
            title: "Balancete processado",
            meta: [
              ["Empresa", `${empresa.name} · NIF ${empresa.nif}`],
              ["Saldos iniciais", opening ? `Balancete de ${formatDate(opening.referenceDate)} (confirmado)` : "Sem balancete confirmado"],
              ["Movimentos", `${approved.length} documentos aprovados${lastDate ? ` até ${formatDate(lastDate)}` : ""}`],
              ["Nota", "Cobre só os documentos processados no MIURA."],
              ["Gerado por", "MIURA"],
            ],
            columns: [
              { header: "N.º da conta", key: "conta", width: 14 },
              { header: "Descrição da conta", key: "descricao", width: 44 },
              { header: "Mov. a débito", key: "md", kind: "money", width: 16 },
              { header: "Mov. a crédito", key: "mc", kind: "money", width: 16 },
              { header: "Saldo devedor", key: "sd", kind: "money", width: 16 },
              { header: "Saldo credor", key: "sc", kind: "money", width: 16 },
            ],
            rows: lines.map((l) => ({ conta: l.account, descricao: name(l.account), md: m(l.debitCents), mc: m(l.creditCents), sd: m(l.debitBalanceCents), sc: m(l.creditBalanceCents) })),
            totals: { descricao: "Total", md: m(t.debitCents), mc: m(t.creditCents), sd: m(t.debitBalanceCents), sc: m(t.creditBalanceCents) },
          },
        ],
      });
      recordExport({ empresaId: empresa.id, map: "balancete", fileName, rows: lines.length, filters: opening ? `Desde ${formatDate(opening.referenceDate)}` : "Sem saldos iniciais" });
      toast.success("Balancete exportado", { description: fileName });
    } catch {
      toast.error("Não foi possível exportar o balancete.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {!opening && (
        <div className="flex gap-3 rounded-[12px] border border-amber-200 bg-amber-50 p-4 text-[14px] text-amber-900">
          <HugeiconsIcon icon={Alert02Icon} size={18} className="mt-0.5 shrink-0 text-amber-600" />
          <p>
            {unconfirmed ? `O balancete de ${formatDateLong(unconfirmed.referenceDate)} ainda não foi confirmado` : "Ainda não há balancete confirmado"}, por isso este balancete
            mostra só os movimentos, sem saldos iniciais.{" "}
            <Link href="/balancete" className="font-medium underline underline-offset-4">
              {unconfirmed ? "Confirmar saldos iniciais" : "Carregar o balancete"}
            </Link>
          </p>
        </div>
      )}

      <Group
        title="Balancete processado"
        icon={Analytics01Icon}
        count={lines.length}
        description={opening ? `saldos de ${formatDateLong(opening.referenceDate)} + ${approved.length} documentos aprovados` : `${approved.length} documentos aprovados`}
        action={
          <Button onClick={exportXlsx} disabled={busy || lines.length === 0}>
            <HugeiconsIcon icon={busy ? Loading03Icon : Xls02Icon} size={17} className={cn(busy && "animate-spin")} />
            Exportar .xlsx
          </Button>
        }
        bodyClassName="overflow-hidden"
      >
        <p className="border-b border-neutral-200 bg-neutral-50 px-4 py-2.5 text-[14px] text-neutral-600">
          Cobre só os documentos processados no MIURA e aprovados.
          {pending > 0 && (
            <>
              {" "}
              {pending} {pending === 1 ? "documento por aprovar fica" : "documentos por aprovar ficam"} de fora até serem{" "}
              <Link href="/revisao" className="font-medium text-night underline underline-offset-2">
                aprovados
              </Link>
              .
            </>
          )}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr>
                {["N.º da conta", "Descrição da conta", "Mov. a débito", "Mov. a crédito", "Saldo devedor", "Saldo credor"].map((h, i) => (
                  <th key={h} scope="col" className={cn(th, i >= 2 && "text-right", i === 0 && "w-32")}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.length === 0 ? (
                <EmptyRow cols={6}>Sem saldos iniciais nem documentos aprovados.</EmptyRow>
              ) : (
                lines.map((l) => (
                  <tr key={l.account} className={tr}>
                    <td className={cn(td, "font-medium tabular-nums")}>{l.account}</td>
                    <td className={td}>{name(l.account)}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{money(l.debitCents)}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{money(l.creditCents)}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{money(l.debitBalanceCents)}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{money(l.creditBalanceCents)}</td>
                  </tr>
                ))
              )}
            </tbody>
            {lines.length > 0 && (
              <tfoot>
                <tr className="border-t border-neutral-300 bg-neutral-50 font-medium">
                  <td colSpan={2} className={cn(td, balanced ? "text-neutral-600" : "text-red-700")}>
                    {balanced ? "Total · equilibrado" : "Total · não equilibrado"}
                  </td>
                  <td className={cn(td, "text-right tabular-nums")}>{formatKz(t.debitCents)}</td>
                  <td className={cn(td, "text-right tabular-nums")}>{formatKz(t.creditCents)}</td>
                  <td className={cn(td, "text-right tabular-nums")}>{formatKz(t.debitBalanceCents)}</td>
                  <td className={cn(td, "text-right tabular-nums")}>{formatKz(t.creditBalanceCents)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Group>
    </div>
  );
}
