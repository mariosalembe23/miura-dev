"use client";

import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  BalanceScaleIcon,
  Building03Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  FileAddIcon,
  FileUploadIcon,
  FolderUploadIcon,
  Loading03Icon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import { Group } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/date-picker";
import { cn } from "@/lib/utils";
import { formatDate, previousDay } from "@/lib/format";
import { BalanceteDialog } from "@/features/contabilidade/balancete-dialog";
import { useEmpresaData } from "@/features/dados/store";
import { useEmpresa } from "@/features/empresas/empresa-context";
import { filesFromDrop, mergePicked, toPicked, type PickedFile } from "./drop";
import { FileList } from "./file-list";
import { DOCUMENT_EXTENSIONS, analyzeFolder, countDuplicates } from "./folder";
import { newBatchSchema, type NewBatchInput } from "./schema";
import type { Batch, BatchKind } from "./types";

const FORMATS = DOCUMENT_EXTENSIONS.join(", ").toUpperCase();

type FieldErrors = Partial<Record<keyof NewBatchInput, string>>;
type SubmitStage = "idle" | "uploading" | "registering";

const STAGE_LABEL: Record<Exclude<SubmitStage, "idle">, string> = {
  uploading: "A enviar ficheiros",
  registering: "A registar o envio e a colocar na fila",
};

async function sha256(file: File): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Anima um valor de 0 a 100 com easing (usado na simulação do envio). */
function animateTo(durationMs: number, onFrame: (pct: number) => void): Promise<void> {
  return new Promise((resolve) => {
    const start = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      onFrame(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
}

function FormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return <FieldError className="animate-in text-[13px] duration-200 fade-in slide-in-from-top-1">{message}</FieldError>;
}

function Required() {
  return <span className="text-red-600">*</span>;
}

export function NewBatchForm({ onCreated }: { onCreated: (input: NewBatchInput) => Batch }) {
  const { current } = useEmpresa();
  const { balancetes } = useEmpresaData();
  const id = useId();
  const filesInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const picksRef = useRef<PickedFile[]>([]);

  const [kind, setKind] = useState<BatchKind | "">("");
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");
  const [notes, setNotes] = useState("");
  const [picks, setPicks] = useState<PickedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [balanceteOpen, setBalanceteOpen] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [stage, setStage] = useState<SubmitStage>("idle");
  const [uploadPct, setUploadPct] = useState(0);
  const [lastCreated, setLastCreated] = useState<Batch | null>(null);

  const busy = stage !== "idle";
  const readable = picks.filter((p) => !p.unreadable);
  const analysis = analyzeFolder(readable.map((p) => ({ name: p.file.name, path: p.path, size: p.file.size, key: p.key })));
  const acceptedKeys = new Set(analysis.accepted.map((f) => f.key));
  const accepted = readable.filter((p) => acceptedKeys.has(p.key));
  const hashes = accepted.flatMap((p) => p.hash ?? []);
  const hashing = hashes.length < accepted.length;

  const referenceDate = periodStart ? previousDay(periodStart) : null;
  const balancete = balancetes.find((b) => b.referenceDate === referenceDate);
  const clearError = (key: keyof NewBatchInput) => setErrors((prev) => ({ ...prev, [key]: undefined }));

  // Largar um ficheiro fora da área faria o browser abri-lo e perder o formulário.
  useEffect(() => {
    const prevent = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
    };
    window.addEventListener("dragover", prevent);
    window.addEventListener("drop", prevent);
    return () => {
      window.removeEventListener("dragover", prevent);
      window.removeEventListener("drop", prevent);
    };
  }, []);

  function updatePicks(next: PickedFile[]) {
    picksRef.current = next;
    setPicks(next);
  }

  async function addFiles(incoming: PickedFile[]) {
    if (incoming.length === 0) return;
    const before = picksRef.current;
    const next = mergePicked(before, incoming);
    if (next === before) {
      toast.info("Nenhum ficheiro novo", { description: "Estes ficheiros já estão na lista ou a pasta está vazia." });
      return;
    }
    const added = next.slice(before.length);
    updatePicks(next);
    clearError("documentCount");
    setLastCreated(null);

    const { accepted: valid, byKind } = analyzeFolder(added.map((p) => ({ name: p.file.name, path: p.path, size: p.file.size, key: p.key })));

    // Sugere o tipo a partir da estrutura das pastas, se ainda não foi escolhido.
    const suggested = byKind.compras && byKind.vendas ? "misto" : byKind.compras ? "compras" : byKind.vendas ? "vendas" : null;
    if (suggested) {
      setKind((prev) => prev || suggested);
      clearError("kind");
    }

    // Duplicados por hash do conteúdo (CLAUDE.md §3.2), com progresso visível.
    const validKeys = new Set(valid.map((f) => f.key));
    const toHash = added.filter((p) => validKeys.has(p.key));
    for (let i = 0; i < toHash.length; i += 8) {
      const done = new Map<string, string | null>(
        await Promise.all(toHash.slice(i, i + 8).map(async (p) => [p.key, await sha256(p.file).catch(() => null)] as const)),
      );
      updatePicks(
        picksRef.current.map((p) => {
          const hash = done.get(p.key);
          if (hash === undefined) return p;
          return hash === null ? { ...p, unreadable: true } : { ...p, hash };
        }),
      );
    }
  }

  function handlePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [], (f) => toPicked(f));
    e.target.value = "";
    void addFiles(files);
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (busy) return;
    try {
      await addFiles(await filesFromDrop(e.dataTransfer));
    } catch {
      toast.error("Não foi possível ler os ficheiros", { description: "Tente de novo com os botões Escolher ficheiros ou Escolher pasta." });
    }
  }

  function reset() {
    setKind("");
    setPeriodStart("");
    setPeriodEnd("");
    setNotes("");
    updatePicks([]);
    setErrors({});
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const parsed = newBatchSchema.safeParse({
      kind: kind || undefined,
      periodStart,
      periodEnd,
      documentCount: accepted.length,
      notes: notes.trim() || undefined,
    });

    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof NewBatchInput;
        next[key] ??= issue.message;
      }
      setErrors(next);
      toast.error("Faltam dados no envio", { description: "Corrija os campos assinalados." });
      return;
    }

    // TODO(Sprint 1): enviar os ficheiros para o Supabase Storage (com progresso real do upload)
    // e criar `lote` + `documentos` numa Server Action. Aqui o envio é apenas simulado.
    setLastCreated(null);
    setStage("uploading");
    setUploadPct(0);
    await animateTo(1400, setUploadPct);
    setStage("registering");
    await new Promise((r) => setTimeout(r, 700));

    const batch = onCreated(parsed.data);
    setStage("idle");
    setLastCreated(batch);
    toast.success(`Envio ${batch.code} criado`, {
      description: `${batch.documentCount} ${batch.documentCount === 1 ? "documento" : "documentos"} em fila para processamento.`,
    });
    reset();
  }

  return (
    <Group
      title="Novo envio"
      icon={Upload04Icon}
      description="um ficheiro, vários ou uma pasta"
      delay={120}
      action={
        <span className="inline-flex items-center gap-2 rounded-[8px] bg-surface px-2.5 py-1 text-[13px] text-neutral-600 ring-1 ring-neutral-200">
          <HugeiconsIcon icon={Building03Icon} size={14} />
          {current.name}
        </span>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6">
        {lastCreated && (
          <div
            role="status"
            className="mb-6 flex animate-in items-center gap-3 rounded-[12px] border border-emerald-100 bg-emerald-50 px-4 py-3 text-[15px] text-emerald-800 duration-300 fade-in slide-in-from-top-1"
          >
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={19} className="shrink-0" />
            <span className="flex-1">
              Envio <strong className="font-semibold">{lastCreated.code}</strong> criado com {lastCreated.documentCount} {lastCreated.documentCount === 1 ? "documento" : "documentos"}. O
              processamento corre em segundo plano.
            </span>
            <button type="button" aria-label="Fechar" onClick={() => setLastCreated(null)} className="grid size-7 cursor-pointer place-items-center rounded-[7px] hover:bg-emerald-100">
              <HugeiconsIcon icon={Cancel01Icon} size={15} />
            </button>
          </div>
        )}

        <input ref={filesInputRef} type="file" multiple tabIndex={-1} aria-hidden="true" className="sr-only" accept={DOCUMENT_EXTENSIONS.map((x) => `.${x}`).join(",")} onChange={handlePicked} />
        <input ref={folderInputRef} type="file" multiple tabIndex={-1} aria-hidden="true" className="sr-only" onChange={handlePicked} {...{ webkitdirectory: "", directory: "" }} />
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!busy) setDragging(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
          }}
          onDrop={handleDrop}
          className={cn(
            "rounded-[14px] border border-dashed px-5 text-center transition-colors",
            picks.length ? "py-6" : "py-10",
            dragging ? "border-brand-500 bg-brand-50" : errors.documentCount ? "border-red-400 bg-neutral-50" : "border-neutral-300 bg-neutral-50",
          )}
        >
          <HugeiconsIcon icon={FileUploadIcon} size={30} className={cn("mx-auto", dragging ? "text-brand-600" : "text-neutral-500")} />
          <p className="mt-3 text-[17px] font-medium">{dragging ? "Largue para adicionar" : picks.length ? "Arraste mais documentos para aqui" : "Arraste os documentos para aqui"}</p>
          <p className="mt-1 text-[14px] text-neutral-500">Um ficheiro, vários ou uma pasta com subpastas · {FORMATS}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button type="button" variant="outline" disabled={busy} onClick={() => filesInputRef.current?.click()}>
              <HugeiconsIcon icon={FileAddIcon} size={17} />
              Escolher ficheiros
            </Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => folderInputRef.current?.click()}>
              <HugeiconsIcon icon={FolderUploadIcon} size={17} />
              Escolher pasta
            </Button>
          </div>
        </div>
        {errors.documentCount && (
          <div className="mt-2">
            <FormError message={errors.documentCount} />
          </div>
        )}

        {picks.length > 0 && (
          <FileList
            picks={picks}
            analysis={analysis}
            batchKind={kind}
            hashed={hashes.length}
            duplicates={hashing ? null : countDuplicates(hashes)}
            disabled={busy}
            onRemove={(key) => updatePicks(picksRef.current.filter((p) => p.key !== key))}
          />
        )}

        <fieldset disabled={busy} className="mt-6 grid gap-x-5 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">
          <Field data-invalid={!!errors.kind || undefined}>
            <FieldLabel htmlFor={`${id}-kind`}>
              Tipo de documentos <Required />
            </FieldLabel>
            <Select
              value={kind}
              onValueChange={(v) => {
                setKind(v as BatchKind);
                clearError("kind");
              }}
            >
              <SelectTrigger id={`${id}-kind`} aria-invalid={!!errors.kind || undefined} className="w-full">
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="compras">Compras</SelectItem>
                <SelectItem value="vendas">Vendas</SelectItem>
                <SelectItem value="misto">Compras e vendas</SelectItem>
              </SelectContent>
            </Select>
            <FormError message={errors.kind} />
          </Field>

          <Field data-invalid={!!errors.periodStart || undefined}>
            <FieldLabel htmlFor={`${id}-start`}>
              Início do período <Required />
            </FieldLabel>
            <DatePicker
              id={`${id}-start`}
              value={periodStart}
              invalid={!!errors.periodStart}
              onChange={(v) => {
                setPeriodStart(v);
                clearError("periodStart");
                if (periodEnd && periodEnd < v) setPeriodEnd("");
              }}
            />
            <FormError message={errors.periodStart} />
          </Field>

          <Field data-invalid={!!errors.periodEnd || undefined}>
            <FieldLabel htmlFor={`${id}-end`}>
              Fim do período <Required />
            </FieldLabel>
            <DatePicker
              id={`${id}-end`}
              value={periodEnd}
              min={periodStart || undefined}
              invalid={!!errors.periodEnd}
              onChange={(v) => {
                setPeriodEnd(v);
                clearError("periodEnd");
              }}
            />
            <FormError message={errors.periodEnd} />
          </Field>

          <Field data-invalid={!!errors.notes || undefined}>
            <FieldLabel htmlFor={`${id}-notes`}>Observações</FieldLabel>
            <Input
              id={`${id}-notes`}
              value={notes}
              maxLength={500}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Escreva as suas observações"
            />
            <FormError message={errors.notes} />
          </Field>
        </fieldset>

        {referenceDate && (
          <div className="mt-5 flex animate-in flex-wrap items-center gap-x-3 gap-y-2 rounded-[12px] border border-neutral-200 bg-neutral-50 px-4 py-3 text-[14px] duration-300 fade-in">
            <HugeiconsIcon icon={BalanceScaleIcon} size={18} className={balancete ? "text-emerald-600" : "text-amber-600"} />
            <p className="min-w-0 flex-1 basis-60 text-neutral-600">
              {balancete ? (
                <>
                  <span className="font-medium text-night">Balancete de {formatDate(referenceDate)} já carregado.</span>{" "}
                  {balancete.awaitingRead ? "À espera de leitura." : balancete.confirmedAt ? "Saldos iniciais confirmados." : "Saldos iniciais por confirmar."}
                </>
              ) : (
                <>
                  <span className="font-medium text-night">Falta o balancete de {formatDate(referenceDate)}.</span> Basta carregá-lo uma vez por período; os documentos podem seguir já.
                </>
              )}
            </p>
            {!balancete && (
              <Button type="button" size="sm" variant="outline" className="h-8" disabled={busy} onClick={() => setBalanceteOpen(true)}>
                Carregar balancete
              </Button>
            )}
          </div>
        )}

        {busy && (
          <div className="mt-5 animate-in duration-300 fade-in">
            <div className="flex items-center justify-between text-[14px]">
              <span className="font-medium">{STAGE_LABEL[stage]}</span>
              <span className="text-neutral-500 tabular-nums">{stage === "uploading" ? `${uploadPct}%` : "quase pronto"}</span>
            </div>
            <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-100">
              {stage === "uploading" ? (
                <div className="h-full rounded-full bg-brand-500" style={{ width: `${uploadPct}%` }} />
              ) : (
                <div className="indeterminate absolute inset-y-0 w-1/3 rounded-full bg-brand-500" />
              )}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-5">
          <Button type="submit" size="lg" disabled={hashing || busy} className="min-w-52">
            {busy ? (
              <>
                <HugeiconsIcon icon={Loading03Icon} size={18} className="animate-spin" />
                {stage === "uploading" ? `A enviar… ${uploadPct}%` : "A registar…"}
              </>
            ) : (
              <>
                <HugeiconsIcon icon={Upload04Icon} size={18} />
                Iniciar processamento
              </>
            )}
          </Button>
          {!busy && (picks.length > 0 || kind || periodStart || notes) && (
            <Button type="button" variant="ghost" size="lg" onClick={reset}>
              Limpar
            </Button>
          )}
        </div>
      </form>
      {/* Fora do <form>: o envio do diálogo não pode submeter este formulário. */}
      <BalanceteDialog open={balanceteOpen} periodStart={periodStart} onClose={() => setBalanceteOpen(false)} />
    </Group>
  );
}
