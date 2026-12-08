"use client";

import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  BalanceScaleIcon,
  CheckmarkCircle02Icon,
  File02Icon,
  LockIcon,
  MultiplicationSignCircleIcon,
  Upload04Icon,
  ArrowUpRight01Icon,
  ArrowDownLeft01Icon,
} from "@hugeicons/core-free-icons";
import { Group, StatCard, kzValue, td, th, tr } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { formatDateTime } from "@/features/dados/ui";
import { validateBalancete, type AccountNature } from "@/lib/rules/balancete";
import { formatDate, formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";

const nextDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

export function Balancete() {
  const { empresa, accounts, balancete } = useEmpresaData();
  const { ackBalanceteIssue, confirmBalancete } = useStore();

  if (!balancete) {
    return (
      <div className="rounded-[16px] border border-dashed border-neutral-300 px-6 py-16 text-center">
        <p className="text-[17px] font-medium">Ainda não há balancete para {empresa.name}</p>
        <p className="mt-1 text-[15px] text-neutral-500">Envie o balancete mais recente junto com o próximo lote de documentos.</p>
      </div>
    );
  }

  const plan = new Map<string, AccountNature>(accounts.map((a) => [a.code, a.nature]));
  const check = validateBalancete(balancete.lines, plan);
  const key = (i: { account: string; rule: string }) => `${i.rule}:${i.account}`;
  const open = check.issues.filter((i) => !balancete.acknowledged.includes(key(i)));
  const confirmed = !!balancete.confirmedAt;
  const canConfirm = check.balanced && open.length === 0 && !confirmed;
  const issueFor = (account: string) => check.issues.find((i) => i.account === account);
  const start = nextDay(balancete.referenceDate);

  return (
    <div className="space-y-5">
      <div className="intro flex flex-col gap-4 rounded-[16px] border border-neutral-200 bg-neutral-50 p-1.5 md:flex-row md:items-center">
        <div className="flex flex-1 items-center gap-3 rounded-[12px] border border-neutral-200 bg-surface px-4 py-3">
          <span className="grid size-10 place-items-center rounded-[10px] bg-brand-50 text-brand-700">
            <HugeiconsIcon icon={File02Icon} size={19} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-medium">{balancete.fileName}</p>
            <p className="text-[14px] text-neutral-500">
              Saldos a {formatDate(balancete.referenceDate)} · {balancete.lines.length} contas
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-2 md:px-1">
          <Button variant="outline" onClick={() => toast.info("Substituir balancete", { description: "Envie o novo balancete no formulário de carregamento do lote." })}>
            <HugeiconsIcon icon={Upload04Icon} size={17} />
            Substituir
          </Button>
          <Button
            disabled={!canConfirm}
            onClick={() => {
              confirmBalancete(empresa.id);
              toast.success("Saldos iniciais confirmados", { description: `Período a partir de ${formatDate(start)}.` });
            }}
          >
            <HugeiconsIcon icon={confirmed ? LockIcon : CheckmarkCircle02Icon} size={17} />
            {confirmed ? "Saldos confirmados" : "Confirmar saldos iniciais"}
          </Button>
        </div>
      </div>

      {confirmed && (
        <p className="intro flex items-center gap-2 rounded-[12px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} size={17} />
          Os saldos finais deste balancete são os saldos iniciais do período a partir de {formatDate(start)}. Confirmados por {balancete.confirmedBy} em{" "}
          {formatDateTime(balancete.confirmedAt!)}.
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total devedor" icon={ArrowUpRight01Icon} value={kzValue(check.totalDebitCents)} suffix="Kz" hint={`${balancete.lines.filter((l) => l.debitCents > 0).length} contas com saldo devedor`} />
        <StatCard label="Total credor" icon={ArrowDownLeft01Icon} value={kzValue(check.totalCreditCents)} suffix="Kz" hint={`${balancete.lines.filter((l) => l.creditCents > 0).length} contas com saldo credor`} delay={60} />
        <StatCard
          label="Diferença"
          icon={BalanceScaleIcon}
          value={kzValue(check.totalDebitCents - check.totalCreditCents)}
          suffix="Kz"
          tone={check.balanced ? undefined : "red"}
          hint={`${check.balanced ? "Equilibrado" : "Desequilibrado"} · ${open.length ? `${open.length} anomalia${open.length > 1 ? "s" : ""} por analisar` : "sem anomalias por analisar"}`}
          delay={120}
        />
      </div>

      <Group title="Validação" icon={BalanceScaleIcon} description="antes de aceitar os saldos" delay={120}>
        <ul>
          <li className="flex gap-3 px-4 py-3">
            <HugeiconsIcon icon={check.balanced ? CheckmarkCircle02Icon : MultiplicationSignCircleIcon} size={18} strokeWidth={2} className={cn("mt-0.5 shrink-0", check.balanced ? "text-emerald-600" : "text-red-600")} />
            <div className="text-[14px]">
              <p>
                <span className="mr-1.5 text-neutral-400">B01</span>
                <span className="font-medium">Total devedor = total credor</span>
              </p>
              <p className="text-neutral-600">{check.balanced ? "O balancete está equilibrado." : "O balancete não está equilibrado: não pode ser aceite."}</p>
            </div>
          </li>
          {check.issues.length === 0 && (
            <li className="flex gap-3 border-t border-neutral-200 px-4 py-3 text-[14px]">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={18} strokeWidth={2} className="mt-0.5 shrink-0 text-emerald-600" />
              <p>Todas as contas existem no plano e têm saldo coerente com a natureza.</p>
            </li>
          )}
          {check.issues.map((i) => {
            const done = balancete.acknowledged.includes(key(i));
            return (
              <li key={key(i)} className="flex flex-col gap-2 border-t border-neutral-200 px-4 py-3 sm:flex-row sm:items-center">
                <div className="flex flex-1 gap-3 text-[14px]">
                  <HugeiconsIcon icon={done ? CheckmarkCircle02Icon : Alert02Icon} size={18} strokeWidth={2} className={cn("mt-0.5 shrink-0", done ? "text-emerald-600" : "text-amber-600")} />
                  <div>
                    <p>
                      <span className="mr-1.5 text-neutral-400">{i.rule}</span>
                      <span className="font-medium">Conta {i.account}</span>
                    </p>
                    <p className="text-neutral-600">{i.reason}</p>
                  </div>
                </div>
                {done ? (
                  <span className="text-[13px] text-emerald-700">Analisada</span>
                ) : (
                  <Button size="sm" variant="outline" className="h-8" onClick={() => ackBalanceteIssue(empresa.id, key(i))}>
                    Marcar como analisada
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Group>

      <Group title="Contas e saldos" icon={File02Icon} count={balancete.lines.length} delay={180} bodyClassName="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse">
            <thead>
              <tr>
                <th className={th}>Conta</th>
                <th className={th}>Designação</th>
                <th className={cn(th, "text-right")}>Devedor</th>
                <th className={cn(th, "text-right")}>Credor</th>
                <th className={cn(th, "text-right")}>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {balancete.lines.map((l) => {
                const issue = issueFor(l.account);
                const bal = l.debitCents - l.creditCents;
                return (
                  <tr key={l.account} className={cn(tr, issue && "bg-amber-50/50")}>
                    <td className={cn(td, "font-medium tabular-nums")}>
                      {l.account}
                      {issue && <HugeiconsIcon icon={Alert02Icon} size={14} className="ml-2 inline text-amber-600" />}
                    </td>
                    <td className={td}>{l.name}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{l.debitCents ? formatKz(l.debitCents) : ""}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{l.creditCents ? formatKz(l.creditCents) : ""}</td>
                    <td className={cn(td, "text-right tabular-nums")}>
                      {formatKz(Math.abs(bal))} <span className="text-[13px] text-neutral-500">{bal >= 0 ? "D" : "C"}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-neutral-300 bg-neutral-50 font-medium">
                <td colSpan={2} className={td}>
                  Totais
                </td>
                <td className={cn(td, "text-right tabular-nums")}>{formatKz(check.totalDebitCents)}</td>
                <td className={cn(td, "text-right tabular-nums")}>{formatKz(check.totalCreditCents)}</td>
                <td className={td} />
              </tr>
            </tfoot>
          </table>
        </div>
      </Group>
    </div>
  );
}
