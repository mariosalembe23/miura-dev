"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  BookOpen01Icon,
  CheckListIcon,
  Clock01Icon,
  DocumentValidationIcon,
  LeftToRightListBulletIcon,
  TickDouble02Icon,
  UndoIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { SearchField, UnderlineTabs, td, th, tr, type TabItem } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { docAmounts, partyLabel, uncertainFields, validationFor } from "@/features/dados/derive";
import { overallStatus } from "@/lib/rules/validation";
import { ReviewPill, VALIDATION_STYLE, ValidationPill } from "@/features/dados/ui";
import type { Doc, FieldKey } from "@/features/dados/types";
import { formatDateLong, formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { InvoicePreview } from "./invoice-preview";
import { ClassificationTab, FieldsTab, HistoryTab, ValidationTab } from "./review-tabs";

type Tab = "campos" | "classificacao" | "validacao" | "historico";
type QueueView = "por_rever" | "todos";

function Queue({
  docs,
  currentId,
  onPick,
  statusOf,
}: {
  docs: Doc[];
  currentId: string;
  onPick: (id: string) => void;
  statusOf: (d: Doc) => ReturnType<typeof overallStatus>;
}) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const list = docs.filter((d) => !query || [d.fields.number.value, d.fields.issuerName.value, d.fields.issuerNif.value].join(" ").toLowerCase().includes(query));
  return (
    <div className="flex flex-col">
      <div className="px-4 pb-3">
        <SearchField value={q} onChange={setQ} placeholder="Número, nome ou NIF…" className="sm:w-full" />
      </div>
      <div className="overflow-x-auto border-t border-neutral-200">
        <table className="w-full min-w-[720px] border-collapse">
          <thead>
            <tr>
              <th scope="col" className={th}>Documento</th>
              <th scope="col" className={th}>Validação</th>
              <th scope="col" className={th}>Revisão</th>
              <th scope="col" className={th}>Fornecedor / cliente</th>
              <th scope="col" className={cn(th, "text-right")}>Total (Kz)</th>
            </tr>
          </thead>
          <tbody>
            {list.map((d) => {
              const on = d.id === currentId;
              return (
                <tr
                  key={d.id}
                  aria-current={on || undefined}
                  onClick={() => onPick(d.id)}
                  className={cn(tr, "cursor-pointer", on && "bg-brand-50/70 hover:bg-brand-50")}
                >
                  <td className={td}>
                    <button type="button" onClick={() => onPick(d.id)} className="cursor-pointer text-left font-medium outline-none focus-visible:underline">
                      {d.fields.number.value ?? "Sem número"}
                    </button>
                    <span className="ml-2 text-[13px] text-neutral-500">{d.kind === "compras" ? "Compra" : "Venda"}</span>
                  </td>
                  <td className={td}>
                    <ValidationPill status={statusOf(d)} bare />
                  </td>
                  <td className={td}>
                    <ReviewPill state={d.review} bare />
                  </td>
                  <td className={cn(td, "max-w-[220px] truncate")} title={d.fields.issuerName.value ?? ""}>
                    {d.fields.issuerName.value ?? <span className="text-amber-700">Sem nome</span>}
                  </td>
                  <td className={cn(td, "text-right tabular-nums")}>{d.fields.total.value ?? "—"}</td>
                </tr>
              );
            })}
            {list.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[14px] text-neutral-500">
                  Nenhum documento.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ReviewWorkspace() {
  const router = useRouter();
  const params = useSearchParams();
  const store = useStore();
  const { empresa, docs, accounts, journals, batches, ctxFor, regimeFlagOf, duplicatesOf } = useEmpresaData();
  const [view, setView] = useState<QueueView>("por_rever");
  const [tab, setTab] = useState<Tab>("campos");
  const [active, setActive] = useState<FieldKey | null>(null);
  const [queueOpen, setQueueOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const statusOf = (d: Doc) => overallStatus(validationFor(d, ctxFor(d)));
  const queue = view === "por_rever" ? docs.filter((d) => d.review !== "aprovado") : docs;
  const requested = params.get("doc");
  const doc = docs.find((d) => d.id === requested) ?? queue[0] ?? docs[0];

  if (!doc) {
    return (
      <div className="rounded-[16px] border border-dashed border-neutral-300 px-6 py-16 text-center">
        <p className="text-[17px] font-medium">Sem documentos para rever em {empresa.name}</p>
        <p className="mt-1 text-[15px] text-neutral-500">Quando um envio terminar o processamento, os documentos aparecem aqui.</p>
        <Button asChild className="mt-5">
          <Link href="/documentos/carregar">Carregar documentos</Link>
        </Button>
      </div>
    );
  }

  const ctx = ctxFor(doc);
  const results = validationFor(doc, ctx);
  const status = overallStatus(results);
  const issues = results.filter((r) => r.status !== "conforme");
  const uncertain = uncertainFields(doc);
  const docHistory = store.history.filter((h) => h.entityId === doc.id);
  const index = queue.findIndex((d) => d.id === doc.id);
  const regimeFlag = regimeFlagOf(doc.id);
  const dupes = duplicatesOf(doc.id);
  const { total } = docAmounts(doc);

  const go = (id: string) => {
    setActive(null);
    setQueueOpen(false);
    router.replace(`/revisao?doc=${id}`, { scroll: false });
  };
  const nextId = () => {
    const pending = docs.filter((d) => d.review !== "aprovado" && d.id !== doc.id);
    return pending[0]?.id;
  };

  function approve() {
    store.setReview(doc.id, "aprovado");
    setConfirmOpen(false);
    const next = nextId();
    toast.success(`${doc.fields.number.value ?? "Documento"} aprovado`, {
      description: doc.asset && doc.asset.decision === null ? "Decida agora se entra no mapa de imobilizados." : undefined,
      action: next ? { label: "Seguinte", onClick: () => go(next) } : undefined,
    });
    if (doc.asset && doc.asset.decision === null) setTab("classificacao");
  }

  const tabs: TabItem<Tab>[] = [
    { value: "campos", label: "Campos", icon: DocumentValidationIcon, count: uncertain.length || undefined },
    { value: "classificacao", label: "Classificação", icon: BookOpen01Icon },
    { value: "validacao", label: "Validação", icon: CheckListIcon, count: issues.length || undefined },
    { value: "historico", label: "Histórico", icon: Clock01Icon, count: docHistory.length || undefined },
  ];

  const queuePanel = (
    <>
      <div className="flex items-center justify-center gap-1 px-4 pt-3 pb-3">
        {(["por_rever", "todos"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            className={cn(
              "h-8 cursor-pointer rounded-[8px] px-3 text-[14px] transition-colors",
              view === v ? "bg-night text-surface" : "text-neutral-600 hover:bg-neutral-100",
            )}
          >
            {v === "por_rever" ? `Por rever · ${docs.filter((d) => d.review !== "aprovado").length}` : `Todos · ${docs.length}`}
          </button>
        ))}
      </div>
      <Queue docs={queue} currentId={doc.id} onPick={go} statusOf={statusOf} />
    </>
  );

  return (
    <div className="space-y-4">
      {/* Barra do documento */}
      <div className="intro flex flex-col gap-2 rounded-[16px] border border-neutral-200 bg-neutral-50 p-1.5 2xl:flex-row 2xl:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-[12px] border border-neutral-200 bg-surface px-3 py-2.5">
          <Sheet open={queueOpen} onOpenChange={setQueueOpen}>
            <Button variant="outline" size="sm" className="h-9 shrink-0" onClick={() => setQueueOpen(true)}>
              <HugeiconsIcon icon={LeftToRightListBulletIcon} size={16} />
              Fila
            </Button>
            <SheetContent className="gap-0 p-0 pt-2">
              <SheetHeader className="border-b border-neutral-200 px-5 pt-3 pb-4">
                <SheetTitle className="text-[17px]">Fila de revisão</SheetTitle>
                <SheetDescription>{empresa.name}</SheetDescription>
              </SheetHeader>
              {queuePanel}
            </SheetContent>
          </Sheet>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] text-neutral-500">
              {doc.kind === "compras" ? "Compra" : "Venda"} · {partyLabel(doc)}
              {index >= 0 && (
                <span className="tabular-nums">
                  · {index + 1} de {queue.length}
                </span>
              )}
            </p>
            <p className="truncate text-[17px] font-medium">
              {doc.fields.number.value ?? "Sem número"} <span className="font-normal text-neutral-500">· {doc.fields.issuerName.value ?? "Sem nome"}</span>
            </p>
          </div>
          <div className="hidden shrink-0 text-right sm:block">
            <p className="text-[13px] text-neutral-500">Total</p>
            <p className="text-[17px] font-medium tabular-nums">{total !== null ? formatKz(total) : "Em falta"}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <Button variant="ghost" size="icon-sm" aria-label="Documento anterior" disabled={index <= 0} onClick={() => go(queue[index - 1].id)}>
              <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Documento seguinte" disabled={index < 0 || index >= queue.length - 1} onClick={() => go(queue[index + 1].id)}>
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-1.5 pb-1 2xl:px-1 2xl:pb-0">
          <ValidationPill status={status} />
          <ReviewPill state={doc.review} />
          <span className="flex-1" />
          {doc.review === "pendente" && (
            <Button variant="outline" onClick={() => store.setReview(doc.id, "revisto")}>
              <HugeiconsIcon icon={ViewIcon} size={17} />
              Marcar revisto
            </Button>
          )}
          {doc.review !== "aprovado" ? (
            <Button
              disabled={status === "nao_conforme"}
              title={status === "nao_conforme" ? "Documento não conforme: não pode ser aprovado" : undefined}
              onClick={() => (status === "requer_revisao" ? setConfirmOpen(true) : approve())}
            >
              <HugeiconsIcon icon={TickDouble02Icon} size={17} />
              Aprovar
            </Button>
          ) : (
            <Button variant="outline" onClick={() => store.setReview(doc.id, "revisto")}>
              <HugeiconsIcon icon={UndoIcon} size={17} />
              Reabrir
            </Button>
          )}
        </div>
      </div>

      {status === "nao_conforme" && (
        <div className="intro flex items-start gap-3 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-800">
          <HugeiconsIcon icon={VALIDATION_STYLE.nao_conforme.icon} size={18} className="mt-0.5 shrink-0" />
          <p>
            <span className="font-medium">Não conforme.</span> {results.find((r) => r.status === "nao_conforme")?.reason} O documento não pode ser aprovado nem
            entra nos mapas.
          </p>
        </div>
      )}

      {regimeFlag && (
        <div className="intro flex flex-wrap items-center gap-3 rounded-[12px] border border-amber-200 bg-amber-50 px-4 py-3 text-[14px] text-amber-900">
          <HugeiconsIcon icon={Alert02Icon} size={18} className="shrink-0 text-amber-600" />
          <p className="min-w-0 flex-1">
            <span className="font-medium">O enquadramento fiscal mudou com efeito a {formatDateLong(regimeFlag.from)}.</span> Este documento foi{" "}
            {doc.review === "aprovado" ? "aprovado" : "revisto"} com o regime anterior: confirme a classificação e o lançamento.
          </p>
          <Button
            size="sm"
            variant="outline"
            className="bg-surface"
            onClick={() => {
              store.clearRegimeFlag(doc.id);
              toast.success("Classificação confirmada", { description: "Fica registado no histórico." });
            }}
          >
            Confirmar classificação
          </Button>
        </div>
      )}

      {dupes.length > 0 && (
        <div className="intro flex items-start gap-3 rounded-[12px] border border-amber-200 bg-amber-50 px-4 py-3 text-[14px] text-amber-900">
          <HugeiconsIcon icon={Alert02Icon} size={18} className="mt-0.5 shrink-0 text-amber-600" />
          <p className="min-w-0 flex-1">
            <span className="font-medium">Possível duplicado.</span> Há {dupes.length === 1 ? "outro documento" : `${dupes.length} documentos`} com o mesmo NIF do
            emitente, número e data:{" "}
            {dupes.map((x, i) => (
              <span key={x.id}>
                {i > 0 && ", "}
                <Link href={`/revisao?doc=${x.id}`} className="font-medium underline underline-offset-4">
                  {x.fields.number.value}
                </Link>{" "}
                ({batches.find((b) => b.id === x.batchId)?.code ?? "envio"} · {x.review === "aprovado" ? "aprovado" : x.review === "revisto" ? "revisto" : "pendente"})
              </span>
            ))}
            . Confirme antes de aprovar para não lançar a mesma factura duas vezes.
          </p>
        </div>
      )}

      {/* Documento + painel */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="intro overflow-hidden rounded-[16px] border border-neutral-200 bg-surface lg:sticky lg:top-4 lg:h-[calc(100dvh-120px)]" style={{ "--d": "60ms" } as React.CSSProperties}>
          <InvoicePreview
            doc={doc}
            empresa={empresa}
            active={active}
            onPick={(k) => {
              setTab("campos");
              setActive(k);
              requestAnimationFrame(() => document.getElementById(`field-${k}`)?.focus());
            }}
          />
        </div>

        <div className="intro min-w-0 rounded-[16px] border border-neutral-200 bg-surface" style={{ "--d": "120ms" } as React.CSSProperties}>
          <div className="px-4 pt-3">
            <UnderlineTabs label="Detalhe do documento" tabs={tabs} value={tab} onChange={setTab} />
          </div>
          <div key={`${doc.id}-${tab}`} className="animate-in duration-200 fade-in">
            {tab === "campos" && <FieldsTab doc={doc} active={active} onActive={setActive} />}
            {tab === "classificacao" && <ClassificationTab key={doc.id} doc={doc} accounts={accounts} journals={journals} />}
            {tab === "validacao" && <ValidationTab results={results} />}
            {tab === "historico" && <HistoryTab entries={docHistory} readAt={`${batches.find((b) => b.id === doc.batchId)?.submittedAt ?? "2026-12-01"}T08:14:00`} />}
          </div>
          {doc.approvedBy && (
            <p className="border-t border-neutral-200 px-4 py-3 text-[13px] text-neutral-500">
              Aprovado por <span className="text-night">{doc.approvedBy}</span>
            </p>
          )}
        </div>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[18px]">Aprovar com questões por resolver?</DialogTitle>
            <DialogDescription className="text-[15px]">
              A validação encontrou {issues.length} {issues.length === 1 ? "questão" : "questões"}. Ao aprovar, assume que as analisou.
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-1.5 text-[14px]">
            {issues.map((r) => (
              <li key={r.code} className="rounded-[8px] bg-amber-50 px-3 py-2 text-amber-900">
                <span className="font-medium">{r.rule}:</span> {r.reason}
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Voltar a rever
            </Button>
            <Button onClick={approve}>Aprovar mesmo assim</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
