"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Clock01Icon, Legal01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Group, StatusPill, td, th, tr } from "@/components/kit";
import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { formatDateTime } from "@/features/dados/ui";
import { II_REGIME_LABEL, IVA_REGIME_LABEL, type IiRegime, type IvaRegime } from "@/features/empresas/data";
import { regimeAt } from "@/lib/rules/regime";
import { formatDate, formatDateLong } from "@/lib/format";
import { useToday } from "@/lib/use-today";
import { cn } from "@/lib/utils";

/**
 * Enquadramento fiscal da empresa (v1.4 §3.5). Cada alteração tem data de efeito e fica no histórico:
 * as validações usam o regime em vigor na data de cada documento, não o regime de hoje.
 */
export function EnquadramentoFiscal() {
  const { empresa, regimes } = useEmpresaData();
  const { addRegimeChange } = useStore();
  const now = useToday();
  // Antes de saber a data (pré-renderização), mostra a alteração mais recente já em vigor.
  const inForce = regimeAt(regimes, now || "9999-12-31");
  const [iva, setIva] = useState<IvaRegime>(inForce?.ivaRegime ?? empresa.ivaRegime);
  const [ii, setIi] = useState<IiRegime>(inForce?.iiRegime ?? empresa.iiRegime);
  const [from, setFrom] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const sorted = [...regimes].sort((a, b) => b.from.localeCompare(a.from) || b.at.localeCompare(a.at));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) return setError("Indique a data a partir da qual o novo enquadramento se aplica.");
    if (from < empresa.startDate) return setError(`A data não pode ser anterior ao início de actividade (${formatDateLong(empresa.startDate)}).`);
    const previous = regimeAt(regimes, from);
    if (previous && previous.ivaRegime === iva && previous.iiRegime === ii) return setError(`Em ${formatDateLong(from)} a empresa já tem este enquadramento.`);
    const affected = addRegimeChange({ empresaId: empresa.id, ivaRegime: iva, iiRegime: ii, from, note: note.trim() });
    toast.success("Enquadramento fiscal registado", {
      description: affected
        ? `A partir de ${formatDateLong(from)}. ${affected} ${affected === 1 ? "documento já revisto fica" : "documentos já revistos ficam"} assinalado${affected === 1 ? "" : "s"} para confirmar na revisão.`
        : `A partir de ${formatDateLong(from)}`,
    });
    setFrom("");
    setNote("");
    setError(null);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { label: "Regime do IVA", value: inForce ? IVA_REGIME_LABEL[inForce.ivaRegime] : "—" },
          { label: "Regime do Imposto Industrial", value: inForce ? II_REGIME_LABEL[inForce.iiRegime] : "—" },
        ].map((c, i) => (
          <div key={c.label} className="intro rounded-[16px] border border-neutral-200 bg-neutral-50 p-1.5" style={{ "--d": `${i * 60}ms` } as React.CSSProperties}>
            <div className="rounded-[12px] border border-neutral-200 bg-surface p-4">
              <p className="text-[14px] text-neutral-500">{c.label}</p>
              <p className="mt-2 text-[22px] font-medium">{c.value}</p>
              <p className="mt-1.5 text-[13px] text-neutral-500">{inForce ? `Em vigor desde ${formatDateLong(inForce.from)}` : "Sem enquadramento registado"}</p>
            </div>
          </div>
        ))}
      </div>

      <Group title="Registar alteração" icon={PlusSignIcon} description={empresa.name} delay={120}>
        <form onSubmit={submit} noValidate className="space-y-5 p-5">
          <div className="grid gap-4 md:grid-cols-3">
            <Field>
              <FieldLabel htmlFor="rf-iva">Regime do IVA</FieldLabel>
              <Select value={iva} onValueChange={(v) => setIva(v as IvaRegime)}>
                <SelectTrigger id="rf-iva" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {(Object.keys(IVA_REGIME_LABEL) as IvaRegime[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {IVA_REGIME_LABEL[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="rf-ii">Regime do Imposto Industrial</FieldLabel>
              <Select value={ii} onValueChange={(v) => setIi(v as IiRegime)}>
                <SelectTrigger id="rf-ii" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {(Object.keys(II_REGIME_LABEL) as IiRegime[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {II_REGIME_LABEL[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field data-invalid={!!error || undefined}>
              <FieldLabel htmlFor="rf-from">Em vigor a partir de</FieldLabel>
              <DatePicker id="rf-from" value={from} min={empresa.startDate} invalid={!!error} onChange={(v) => (setFrom(v), setError(null))} />
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="rf-note">Observação</FieldLabel>
            <Input id="rf-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder="Motivo ou documento de enquadramento" />
          </Field>
          {error && <FieldError>{error}</FieldError>}
          <div className="flex flex-wrap items-center gap-3 border-t border-neutral-100 pt-5">
            <Button type="submit">Registar alteração</Button>
            <p className="text-[14px] text-neutral-500">Os documentos com data a partir deste dia passam a ser validados com o novo enquadramento.</p>
          </div>
        </form>
      </Group>

      <Group title="Histórico do enquadramento" icon={Clock01Icon} count={sorted.length} delay={180} bodyClassName="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse">
            <thead>
              <tr>
                {["Em vigor desde", "Regime do IVA", "Regime do II", "Observação", "Registado por", "Registado em", "Situação"].map((h) => (
                  <th key={h} scope="col" className={th}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => {
                const current = inForce?.id === r.id;
                const future = !!now && r.from > now;
                return (
                  <tr key={r.id} className={tr}>
                    <td className={cn(td, "font-medium tabular-nums")}>{formatDate(r.from)}</td>
                    <td className={td}>{IVA_REGIME_LABEL[r.ivaRegime]}</td>
                    <td className={td}>{II_REGIME_LABEL[r.iiRegime]}</td>
                    <td className={cn(td, "max-w-52 truncate text-neutral-600")} title={r.note}>
                      {r.note || "—"}
                    </td>
                    <td className={td}>{r.user}</td>
                    <td className={cn(td, "text-neutral-600 tabular-nums")}>{formatDateTime(r.at)}</td>
                    <td className={td}>
                      {current ? (
                        <StatusPill tone="green">Em vigor</StatusPill>
                      ) : future ? (
                        <StatusPill tone="blue">Agendado</StatusPill>
                      ) : (
                        <StatusPill tone="gray">Substituído</StatusPill>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Group>

      <p className="flex gap-2 text-[13px] text-neutral-500">
        <HugeiconsIcon icon={Legal01Icon} size={16} className="shrink-0" />O histórico não se apaga: para corrigir, registe uma nova alteração com a data certa.
      </p>
    </div>
  );
}
