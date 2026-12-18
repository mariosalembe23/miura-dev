"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  Building03Icon,
  Calculator01Icon,
  CheckmarkSquare02Icon,
  Coins01Icon,
  InformationCircleIcon,
  Invoice01Icon,
  CancelSquareIcon,
  Package01Icon,
  PlusSignIcon,
  TextIcon,
} from "@hugeicons/core-free-icons";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { IVA_REGIME_LABEL } from "@/features/empresas/data";
import { CONFIDENCE_LOW, FIELD_LABEL, accountLabel, docAmounts, entryFor, partyLabel, vatDeductible } from "@/features/dados/derive";
import { PGC_DEFAULT, effectiveJournalDoc, parentCode } from "@/features/dados/plano-pgc";
import type { Account, Doc, FieldKey, HistoryEntry, Journal } from "@/features/dados/types";
import { ConfidenceChip, VALIDATION_STYLE } from "@/features/dados/ui";
import { totals } from "@/lib/rules/entries";
import { ivaFromBase, parseRate } from "@/lib/rules/money";
import type { ValidationResult, ValidationType } from "@/lib/rules/validation";
import { formatKz, formatDateLong } from "@/lib/format";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Campos lidos                                                        */
/* ------------------------------------------------------------------ */

function FieldRow({
  doc,
  k,
  label,
  active,
  onActive,
  multiline,
  hint,
  check,
}: {
  doc: Doc;
  k: FieldKey;
  label?: string;
  active: boolean;
  onActive: (k: FieldKey | null) => void;
  multiline?: boolean;
  hint?: string;
  check?: React.ReactNode;
}) {
  const { updateField } = useStore();
  const f = doc.fields[k];
  const manual = f.origin === "manual";
  const missing = f.value === null;
  const uncertain = !manual && (missing || f.confidence < CONFIDENCE_LOW) && k !== "operationDate";
  const common = {
    id: `field-${k}`,
    defaultValue: f.value ?? "",
    placeholder: k === "operationDate" ? "Não identificada" : "Em falta no documento",
    onFocus: () => onActive(k),
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => updateField(doc.id, k, e.target.value),
    className: cn(uncertain && "border-amber-400 bg-amber-50/40", missing && k !== "operationDate" && "border-red-300 bg-red-50/30"),
  };

  return (
    <div className={cn("rounded-[10px] px-3 py-2.5 transition-colors duration-200", active && "bg-brand-50/70")}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={`field-${k}`} className="text-[14px] text-neutral-700">
          {label ?? FIELD_LABEL[k]}
        </label>
        {k !== "operationDate" && <ConfidenceChip confidence={f.confidence} missing={missing && !manual} manual={manual} />}
      </div>
      {multiline ? (
        <Textarea key={`${doc.id}-${k}-${f.value}`} rows={2} {...common} />
      ) : (
        <Input
          key={`${doc.id}-${k}-${f.value}`}
          {...common}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
      )}
      {manual && (
        <p className="mt-1.5 text-[13px] text-neutral-500">
          Lido pela IA: <span className="text-neutral-700 line-through decoration-neutral-300">{f.ai ?? "em falta"}</span>
        </p>
      )}
      {hint && !manual && <p className="mt-1.5 text-[13px] text-neutral-500">{hint}</p>}
      {check}
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: typeof TextIcon; children: React.ReactNode }) {
  return (
    <section className="border-t border-neutral-200 first:border-t-0">
      <h3 className="flex items-center gap-2 px-4 pt-3.5 pb-1 text-[13px] font-medium text-neutral-500">
        <HugeiconsIcon icon={icon} size={15} />
        {title}
      </h3>
      <div className="grid gap-x-1 px-1 pb-2 sm:grid-cols-2">{children}</div>
    </section>
  );
}

/** Verificação aritmética feita em código (nunca pela IA). */
function CodeCheck({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <p className={cn("mt-1.5 flex items-center gap-1.5 text-[13px]", ok ? "text-emerald-700" : "text-amber-700")}>
      <HugeiconsIcon icon={ok ? CheckmarkSquare02Icon : Alert02Icon} size={14} strokeWidth={2} />
      {children}
    </p>
  );
}

export function FieldsTab({ doc, active, onActive }: { doc: Doc; active: FieldKey | null; onActive: (k: FieldKey | null) => void }) {
  const { base, vat, total } = docAmounts(doc);
  const rate = parseRate(doc.fields.rate.value);
  const expectedVat = base !== null && rate !== null ? ivaFromBase(base, rate) : null;
  const row = (k: FieldKey, extra?: Partial<React.ComponentProps<typeof FieldRow>>) => (
    <FieldRow key={k} doc={doc} k={k} active={active === k} onActive={onActive} {...extra} />
  );

  return (
    <div>
      <Section title="Documento" icon={Invoice01Icon}>
        {row("docType", { hint: "FT, FR, NC, ND ou RC" })}
        {row("number")}
        {row("date", { hint: "dd/mm/aaaa" })}
        {row("operationDate", { hint: "Só quando identificável no documento" })}
      </Section>
      <Section title={partyLabel(doc)} icon={Building03Icon}>
        {row("issuerName", { label: `Nome do ${partyLabel(doc).toLowerCase()}` })}
        {row("issuerNif")}
      </Section>
      <Section title="Valores" icon={Coins01Icon}>
        {row("base")}
        {row("rate")}
        {row("vat", {
          check:
            expectedVat !== null && vat !== null ? (
              <CodeCheck ok={Math.abs(expectedVat - vat) <= 100}>
                Calculado: {formatKz(expectedVat)} ({rate}% × base)
              </CodeCheck>
            ) : null,
        })}
        {row("total", {
          check:
            base !== null && vat !== null && total !== null ? (
              <CodeCheck ok={Math.abs(base + vat - total) <= 100}>Base + IVA = {formatKz(base + vat)}</CodeCheck>
            ) : null,
        })}
        {row("currency")}
      </Section>
      <Section title="Bens e serviços" icon={TextIcon}>
        <div className="sm:col-span-2">{row("description", { multiline: true })}</div>
      </Section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Classificação                                                       */
/* ------------------------------------------------------------------ */

const CLASS_NAME = Object.fromEntries(PGC_DEFAULT.filter((a) => a.code.length === 1).map((a) => [a.code, a.name]));

function AccountSelect({
  id,
  value,
  accounts,
  onChange,
  classes,
}: {
  id: string;
  value: string;
  accounts: Account[];
  onChange: (v: string) => void;
  classes?: string[];
}) {
  const movement = accounts.filter((a) => a.movement && (!a.inactive || a.code === value) && (!classes || classes.includes(a.code[0])));
  const groups = [...new Set(movement.map((a) => a.code[0]))];
  const exists = movement.some((a) => a.code === value);
  return (
    <Select value={exists ? value : undefined} onValueChange={onChange}>
      <SelectTrigger id={id} className={cn("h-11 w-full text-[15px]", !exists && "border-amber-400 bg-amber-50/40")}>
        <SelectValue placeholder={`${value} — não existe no plano`} />
      </SelectTrigger>
      <SelectContent position="popper" className="max-h-80">
        {groups.map((g) => (
          <SelectGroup key={g}>
            <SelectLabel>
              Classe {g} · {CLASS_NAME[g]}
            </SelectLabel>
            {movement
              .filter((a) => a.code[0] === g)
              .map((a) => (
                <SelectItem key={a.code} value={a.code}>
                  <span className="w-20 shrink-0 text-neutral-500 tabular-nums">{a.code}</span>
                  {a.name}
                </SelectItem>
              ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ClassificationTab({ doc, accounts, journals }: { doc: Doc; accounts: Account[]; journals: Journal[] }) {
  const { updateClassification, addAccount, decideAsset } = useStore();
  const { ctxFor } = useEmpresaData();
  const [life, setLife] = useState(String(doc.asset?.usefulLifeYears ?? ""));
  const regime = ctxFor(doc).ivaRegime;
  const deductible = vatDeductible(regime);
  const lines = entryFor(doc, regime);
  const t = totals(lines);
  const mainMissing = !accounts.some((a) => a.code === doc.mainAccount && a.movement && !a.inactive);
  const isCompra = doc.kind === "compras";
  const jdoc = effectiveJournalDoc(journals, doc.journal, doc.journalDoc);
  const journalDocs = (journals.find((j) => j.code === doc.journal)?.documents ?? []).filter((d) => !d.inactive || d.code === jdoc);

  function createSub() {
    if (!doc.newSubaccount) return;
    addAccount(doc.empresaId, { code: doc.mainAccount, name: doc.newSubaccount.name, nature: isCompra ? "devedora" : "credora", movement: true, custom: true });
    toast.success(`Subconta ${doc.mainAccount} criada`, { description: `${doc.newSubaccount.name} · em ${accountLabel(accounts, doc.newSubaccount.parent)}` });
  }

  const label = "mb-1.5 block text-[14px] text-neutral-700";

  return (
    <div className="space-y-5 p-4">
      {mainMissing && (
        <div className="flex gap-3 rounded-[12px] border border-amber-200 bg-amber-50 p-3.5 text-[14px]">
          <HugeiconsIcon icon={Alert02Icon} size={18} className="mt-0.5 shrink-0 text-amber-600" />
          <div className="min-w-0 flex-1">
            <p className="font-medium text-amber-900">A conta {doc.mainAccount} não existe no plano de contas da empresa.</p>
            <p className="mt-0.5 text-amber-800">
              O lançamento fica em revisão até escolher uma conta existente
              {doc.newSubaccount ? " ou criar a subconta sugerida." : "."}
            </p>
            {doc.newSubaccount && parentCode(doc.mainAccount) === doc.newSubaccount.parent && (
              <Button size="sm" variant="outline" className="mt-2.5 bg-surface" onClick={createSub}>
                <HugeiconsIcon icon={PlusSignIcon} size={15} />
                Criar subconta {doc.mainAccount} — {doc.newSubaccount.name}
              </Button>
            )}
          </div>
        </div>
      )}

      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[10px] bg-neutral-50 px-3 py-2.5 text-[14px] text-neutral-600">
        Regime do IVA à data da factura: <span className="font-medium text-night">{IVA_REGIME_LABEL[regime]}</span>
        {isCompra && !deductible && <span>· o IVA integra o custo, sem linha de IVA dedutível.</span>}
        <Link href="/contabilidade/enquadramento-fiscal" className="text-brand-700 underline-offset-4 hover:underline">
          Ver enquadramento
        </Link>
      </p>

      <div className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cls-journal" className={label}>
              Diário
            </label>
            <Select value={doc.journal} onValueChange={(v) => updateClassification(doc.id, { journal: v })}>
              <SelectTrigger id="cls-journal" className="h-11 w-full text-[15px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" className="max-h-72">
                {journals.map((j) => (
                  <SelectItem key={j.code} value={j.code}>
                    <span className="w-8 text-neutral-500 tabular-nums">{j.code}</span>
                    {j.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label htmlFor="cls-jdoc" className={label}>
              Documento
            </label>
            {journalDocs.length === 0 ? (
              <p id="cls-jdoc" className="flex h-11 items-center rounded-[10px] border border-dashed border-amber-300 bg-amber-50 px-3 text-[14px] text-amber-900">
                Em falta.{" "}
                <Link href="/contabilidade/diarios" className="ml-1 font-medium underline underline-offset-4">
                  Registar em Diários e documentos
                </Link>
              </p>
            ) : (
              <Select value={jdoc ?? ""} onValueChange={(v) => updateClassification(doc.id, { journalDoc: v })}>
                <SelectTrigger id="cls-jdoc" className="h-11 w-full text-[15px]">
                  <SelectValue placeholder="Seleccionar o documento" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {journalDocs.map((d) => (
                    <SelectItem key={d.code} value={d.code}>
                      <span className="w-9 text-neutral-500 tabular-nums">{d.code}</span>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
        <div>
          <label htmlFor="cls-main" className={label}>
            {isCompra ? "Conta de custo ou activo" : "Conta de proveito"}
          </label>
          <AccountSelect id="cls-main" value={doc.mainAccount} accounts={accounts} classes={isCompra ? ["1", "2", "7"] : ["6"]} onChange={(v) => updateClassification(doc.id, { mainAccount: v })} />
        </div>
        {(!isCompra || deductible) && (
          <div>
            <label htmlFor="cls-vat" className={label}>
              {isCompra ? "IVA suportado" : "IVA liquidado"}
            </label>
            <AccountSelect id="cls-vat" value={doc.vatAccount} accounts={accounts} classes={["3"]} onChange={(v) => updateClassification(doc.id, { vatAccount: v })} />
          </div>
        )}
        <div>
          <label htmlFor="cls-party" className={label}>
            {isCompra ? "Fornecedor" : "Cliente"}
          </label>
          <AccountSelect id="cls-party" value={doc.partyAccount} accounts={accounts} classes={["3", "4"]} onChange={(v) => updateClassification(doc.id, { partyAccount: v })} />
        </div>
      </div>

      <div>
        <p className={label}>Lançamento proposto</p>
        <div className="overflow-hidden rounded-[12px] border border-neutral-200">
          <table className="w-full border-collapse text-[14px]">
            <thead>
              <tr className="bg-neutral-50 text-left text-neutral-600">
                <th className="h-9 w-14 px-3 font-medium">D/C</th>
                <th className="h-9 px-3 font-medium">Conta</th>
                <th className="h-9 w-40 px-3 text-right font-medium">Valor</th>
              </tr>
            </thead>
            <tbody>
              {lines.length === 0 ? (
                <tr className="border-t border-neutral-200">
                  <td colSpan={3} className="px-3 py-5 text-center text-neutral-500">
                    Sem valor sem IVA não é possível propor o lançamento.
                  </td>
                </tr>
              ) : (
                lines.map((l, i) => {
                  const exists = accounts.some((a) => a.code === l.account);
                  return (
                    <tr key={i} className="border-t border-neutral-200">
                      <td className="h-11 px-3">
                        <span className={cn("rounded-[6px] px-1.5 py-0.5 text-[12px] font-semibold", l.side === "D" ? "bg-brand-50 text-brand-700" : "bg-neutral-100 text-neutral-700")}>
                          {l.side === "D" ? "Déb." : "Créd."}
                        </span>
                      </td>
                      <td className={cn("px-3", l.side === "C" && "pl-8", !exists && "text-amber-700")}>{accountLabel(accounts, l.account)}</td>
                      <td className="px-3 text-right tabular-nums">{formatKz(l.amountCents)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {lines.length > 0 && (
              <tfoot>
                <tr className="border-t border-neutral-200 bg-neutral-50/70 text-[13px]">
                  <td colSpan={2} className="h-10 px-3 text-neutral-600">
                    <span className={cn("inline-flex items-center gap-1.5", t.difference === 0 ? "text-emerald-700" : "text-red-600")}>
                      <HugeiconsIcon icon={t.difference === 0 ? CheckmarkSquare02Icon : CancelSquareIcon} size={14} strokeWidth={2} />
                      {t.difference === 0 ? "Débito = crédito" : `Diferença de ${formatKz(t.difference)}`}
                    </span>
                  </td>
                  <td className="px-3 text-right font-medium tabular-nums">{formatKz(t.debit)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-neutral-500">
          <HugeiconsIcon icon={Calculator01Icon} size={14} />
          Valores calculados em código a partir dos campos lidos; a IA só sugere as contas.
        </p>
      </div>

      <div>
        <label htmlFor="cls-just" className={label}>
          Justificação da classificação
        </label>
        <Textarea
          id="cls-just"
          key={`${doc.id}-${doc.justification}`}
          rows={3}
          defaultValue={doc.justification}
          onBlur={(e) => updateClassification(doc.id, { justification: e.target.value })}
        />
      </div>

      {doc.asset && (
        <div className="rounded-[12px] border border-neutral-200 bg-neutral-50 p-1.5">
          <div className="flex items-center justify-between gap-2 px-2.5 py-2">
            <span className="flex items-center gap-2 text-[15px] font-medium">
              <HugeiconsIcon icon={Package01Icon} size={17} className="text-neutral-500" />
              Possível activo fixo
            </span>
            <span
              className={cn(
                "rounded-[6px] px-2 py-0.5 text-[13px] font-medium",
                doc.asset.decision === "aceite" ? "bg-emerald-50 text-emerald-700" : doc.asset.decision === "rejeitado" ? "bg-neutral-100 text-neutral-600" : "bg-brand-50 text-brand-700",
              )}
            >
              {doc.asset.decision === "aceite" ? "No mapa de imobilizados" : doc.asset.decision === "rejeitado" ? "Tratado como gasto" : "Por decidir"}
            </span>
          </div>
          <div className="space-y-3 rounded-[10px] border border-neutral-200 bg-surface p-3.5 text-[14px]">
            <p className="text-neutral-700">{doc.asset.reason}</p>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <dt className="text-[13px] text-neutral-500">Categoria</dt>
                <dd>{doc.asset.category}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-neutral-500">Conta</dt>
                <dd>{accountLabel(accounts, doc.asset.account)}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-neutral-500">Método</dt>
                <dd>Quotas constantes</dd>
              </div>
            </dl>
            {doc.asset.decision === null &&
              (doc.review !== "aprovado" ? (
                <p className="flex items-center gap-2 rounded-[8px] bg-neutral-50 px-3 py-2 text-[13px] text-neutral-600">
                  <HugeiconsIcon icon={InformationCircleIcon} size={15} />
                  Só entra no mapa de imobilizados depois de aprovar o documento.
                </p>
              ) : (
                <div className="flex flex-wrap items-end gap-2 border-t border-neutral-100 pt-3">
                  <div className="w-36">
                    <label htmlFor="asset-life" className="mb-1 block text-[13px] text-neutral-500">
                      Vida útil (anos)
                    </label>
                    <Input id="asset-life" inputMode="numeric" value={life} onChange={(e) => setLife(e.target.value.replace(/\D/g, ""))} className="h-10" />
                  </div>
                  <Button
                    onClick={() => {
                      const years = Number(life);
                      if (!years) return toast.error("Indique a vida útil em anos.");
                      decideAsset(doc.id, true, years);
                      toast.success("Activo adicionado ao mapa de imobilizados");
                    }}
                    className="h-10"
                  >
                    Adicionar ao mapa
                  </Button>
                  <Button variant="outline" className="h-10" onClick={() => decideAsset(doc.id, false)}>
                    Tratar como gasto
                  </Button>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Validação                                                           */
/* ------------------------------------------------------------------ */

const TYPE_TITLE: Record<ValidationType, string> = {
  formal: "1. Validade formal da factura",
  iva: "2. Dedutibilidade do IVA",
  imposto_industrial: "3. Imposto Industrial",
  classificacao: "Classificação contabilística",
};

export function ValidationTab({ results }: { results: ValidationResult[] }) {
  const types = (Object.keys(TYPE_TITLE) as ValidationType[]).filter((t) => results.some((r) => r.type === t));
  return (
    <div className="space-y-4 p-4">
      {types.map((t) => {
        const order = { nao_conforme: 0, requer_revisao: 1, conforme: 2 } as const;
        const rs = results.filter((r) => r.type === t).sort((a, b) => order[a.status] - order[b.status]);
        const issues = rs.filter((r) => r.status !== "conforme").length;
        return (
          <section key={t} className="overflow-hidden rounded-[12px] border border-neutral-200">
            <h3 className="flex items-center justify-between gap-2 bg-neutral-50 px-3.5 py-2.5 text-[14px] font-medium">
              {TYPE_TITLE[t]}
              <span className={cn("text-[13px] font-normal", issues ? "text-amber-700" : "text-emerald-700")}>
                {issues ? `${issues} ${issues === 1 ? "questão" : "questões"}` : "Sem questões"}
              </span>
            </h3>
            <ul>
              {rs.map((r) => {
                const s = VALIDATION_STYLE[r.status];
                return (
                  <li key={r.code} className="flex gap-3 border-t border-neutral-200 px-3.5 py-3">
                    <HugeiconsIcon
                      icon={s.icon}
                      size={18}
                      strokeWidth={2}
                      className={cn("mt-0.5 shrink-0", r.status === "conforme" ? "text-emerald-600" : r.status === "requer_revisao" ? "text-amber-600" : "text-red-600")}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px]">
                        <span className="mr-1.5 text-neutral-400 tabular-nums">{r.code}</span>
                        <span className="font-medium">{r.rule}</span>
                      </p>
                      <p className="mt-0.5 text-[14px] text-neutral-600">{r.reason}</p>
                      <p className="mt-1 text-[12px] text-neutral-400">{r.source}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Histórico                                                           */
/* ------------------------------------------------------------------ */

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/** Frase da acção: as mudanças de estado lêem-se como acções, o resto como "alterou". */
function actionOf(h: HistoryEntry): string {
  if (h.field === "Estado de revisão") {
    if (h.after === "Aprovado") return "aprovou o documento";
    if (h.after === "Revisto") return "marcou o documento como revisto";
    if (h.after === "Pendente") return "voltou a pôr o documento como pendente";
  }
  return `alterou ${h.field.charAt(0).toLowerCase()}${h.field.slice(1)}`;
}

type TimelineItem = { id: string; at: string; who: string; miura: boolean; action: string; before?: string | null; after?: string | null; showChange: boolean };

export function HistoryTab({ entries, readAt }: { entries: HistoryEntry[]; readAt: string }) {
  const items: TimelineItem[] = [
    ...entries.map((h) => ({
      id: h.id,
      at: h.at,
      who: h.user,
      miura: false,
      action: actionOf(h),
      before: h.before,
      after: h.after,
      showChange: true,
    })),
    { id: "leitura", at: readAt, who: "MIURA", miura: true, action: "leu, validou e classificou o documento", showChange: false },
  ].sort((x, y) => y.at.localeCompare(x.at));

  const days: { day: string; items: TimelineItem[] }[] = [];
  for (const it of items) {
    const day = it.at.slice(0, 10);
    const last = days[days.length - 1];
    if (last?.day === day) last.items.push(it);
    else days.push({ day, items: [it] });
  }

  return (
    <div className="space-y-5 p-4">
      <p className="text-[14px] text-neutral-500">
        {entries.length === 0
          ? "Ainda sem alterações manuais."
          : `${entries.length} ${entries.length === 1 ? "alteração manual" : "alterações manuais"} · a mais recente primeiro`}
      </p>

      {days.map((g) => (
        <section key={g.day}>
          <h4 className="mb-2 text-[13px] font-medium text-neutral-500 tabular-nums">{formatDateLong(g.day)}</h4>
          <ol className="overflow-hidden rounded-[12px] border border-neutral-200">
            {g.items.map((it) => (
              <li key={it.id} className="flex gap-3 border-t border-neutral-200 bg-surface p-3.5 first:border-t-0">
                {it.miura ? (
                  <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-night text-surface" aria-hidden="true">
                    <LogoMark className="h-3.5" />
                  </span>
                ) : (
                  <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-brand-50 text-[12px] font-semibold text-brand-700" aria-hidden="true">
                    {initials(it.who)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[14px]">
                      <span className="font-medium">{it.who}</span> <span className="text-neutral-600">{it.action}</span>
                    </p>
                    <time dateTime={it.at} className="shrink-0 text-[13px] text-neutral-500 tabular-nums">
                      {it.at.slice(11, 16)}
                    </time>
                  </div>
                  {it.showChange && (
                    <dl className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 rounded-[8px] bg-neutral-50 px-3 py-2.5 text-[13px]">
                      <dt className="text-neutral-500">Antes</dt>
                      <dd className="text-neutral-600">{it.before ?? <span className="text-neutral-400">vazio</span>}</dd>
                      <dt className="text-neutral-500">Depois</dt>
                      <dd className="font-medium text-night">{it.after ?? <span className="font-normal text-neutral-400">vazio</span>}</dd>
                    </dl>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <p className="text-[13px] text-neutral-500">O histórico é só de registo: nenhuma alteração é apagada.</p>
    </div>
  );
}
