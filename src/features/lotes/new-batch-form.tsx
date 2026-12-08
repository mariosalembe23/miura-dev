"use client";

import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  Building03Icon,
  Upload04Icon,
  FileAttachmentIcon,
  Folder01Icon,
  Loading03Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { Group } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/date-picker";
import { formatBytes, formatDate, previousDay } from "@/lib/format";
import { useEmpresa } from "@/features/empresas/empresa-context";
import {
  BALANCETE_EXTENSIONS,
  DOCUMENT_EXTENSIONS,
  analyzeFolder,
  countDuplicates,
  extensionOf,
  type FolderAnalysis,
} from "./folder";
import { newBatchSchema, type NewBatchInput } from "./schema";
import type { Batch, BatchKind } from "./types";

type FieldErrors = Partial<Record<keyof NewBatchInput, string>>;
type SubmitStage = "idle" | "uploading" | "registering";

const STAGE_LABEL: Record<Exclude<SubmitStage, "idle">, string> = {
  uploading: "A enviar ficheiros",
  registering: "A registar o lote e a colocar na fila",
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
  const id = useId();
  const folderInputRef = useRef<HTMLInputElement>(null);
  const balanceteInputRef = useRef<HTMLInputElement>(null);

  const [kind, setKind] = useState<BatchKind | "">("");
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");
  const [notes, setNotes] = useState("");
  const [balancete, setBalancete] = useState<File | null>(null);
  const [balanceteError, setBalanceteError] = useState<string | null>(null);
  const [folder, setFolder] = useState<FolderAnalysis | null>(null);
  const [hashed, setHashed] = useState(0);
  const [duplicates, setDuplicates] = useState<number | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [stage, setStage] = useState<SubmitStage>("idle");
  const [uploadPct, setUploadPct] = useState(0);
  const [lastCreated, setLastCreated] = useState<Batch | null>(null);

  const referenceDate = periodStart ? previousDay(periodStart) : null;
  const hashing = folder !== null && duplicates === null;
  const busy = stage !== "idle";
  const balanceteMessage = balanceteError ?? errors.balanceteName;
  const clearError = (key: keyof NewBatchInput) => setErrors((prev) => ({ ...prev, [key]: undefined }));

  async function handleFolder(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const pathOf = (f: File) => f.webkitRelativePath || f.name;
    const analysis = analyzeFolder(files.map((f) => ({ name: f.name, path: pathOf(f), size: f.size })));
    setFolder(analysis);
    setHashed(0);
    setDuplicates(null);
    clearError("documentCount");

    // Sugere o tipo a partir da estrutura das pastas, se ainda não foi escolhido.
    if (!kind) {
      const { compras, vendas } = analysis.byKind;
      if (compras && vendas) setKind("misto");
      else if (compras) setKind("compras");
      else if (vendas) setKind("vendas");
      if (compras || vendas) clearError("kind");
    }

    // Duplicados por hash do conteúdo (CLAUDE.md §3.2), com progresso visível.
    const accepted = new Set(analysis.accepted.map((f) => f.path));
    const toHash = files.filter((f) => accepted.has(pathOf(f)));
    const hashes: string[] = [];
    for (let i = 0; i < toHash.length; i += 8) {
      hashes.push(...(await Promise.all(toHash.slice(i, i + 8).map(sha256))));
      setHashed(hashes.length);
    }
    setDuplicates(countDuplicates(hashes));
  }

  function handleBalancete(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    e.target.value = "";
    if (file && !(BALANCETE_EXTENSIONS as readonly string[]).includes(extensionOf(file.name))) {
      setBalancete(null);
      setBalanceteError(`Formato não suportado. Use ${BALANCETE_EXTENSIONS.join(", ").toUpperCase()}.`);
      return;
    }
    setBalanceteError(null);
    setBalancete(file);
    clearError("balanceteName");
  }

  function reset() {
    setKind("");
    setPeriodStart("");
    setPeriodEnd("");
    setNotes("");
    setBalancete(null);
    setBalanceteError(null);
    setFolder(null);
    setDuplicates(null);
    setErrors({});
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const parsed = newBatchSchema.safeParse({
      kind: kind || undefined,
      periodStart,
      periodEnd,
      documentCount: folder?.accepted.length ?? 0,
      balanceteName: balancete?.name ?? "",
      notes: notes.trim() || undefined,
    });

    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof NewBatchInput;
        next[key] ??= issue.message;
      }
      setErrors(next);
      toast.error("Faltam dados no lote", { description: "Corrija os campos assinalados." });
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
    toast.success(`Lote ${batch.code} criado`, {
      description: `${batch.documentCount} documentos em fila para processamento.`,
    });
    reset();
  }

  function onPickerKey(e: React.KeyboardEvent, target: "folder" | "balancete") {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    (target === "folder" ? folderInputRef : balanceteInputRef).current?.click();
  }

  return (
    <Group
      title="Novo lote de documentos"
      icon={Upload04Icon}
      description="pasta organizada por empresa / ano / tipo"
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
              Lote <strong className="font-semibold">{lastCreated.code}</strong> criado com {lastCreated.documentCount} documentos. O
              processamento corre em segundo plano.
            </span>
            <button type="button" aria-label="Fechar" onClick={() => setLastCreated(null)} className="grid size-7 cursor-pointer place-items-center rounded-[7px] hover:bg-emerald-100">
              <HugeiconsIcon icon={Cancel01Icon} size={15} />
            </button>
          </div>
        )}

        <fieldset disabled={busy} className="grid gap-x-5 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">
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

          <Field data-invalid={!!errors.documentCount || undefined}>
            <FieldLabel htmlFor={`${id}-folder`}>
              Pasta de documentos <Required />
            </FieldLabel>
            <input
              ref={folderInputRef}
              type="file"
              multiple
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={handleFolder}
              {...{ webkitdirectory: "", directory: "" }}
            />
            <InputGroup className="cursor-pointer" onClick={() => folderInputRef.current?.click()}>
              <InputGroupInput
                id={`${id}-folder`}
                readOnly
                value={folder ? (folder.rootName ?? "Pasta seleccionada") : ""}
                placeholder="Seleccionar pasta"
                aria-invalid={!!errors.documentCount || undefined}
                className="cursor-pointer"
                onKeyDown={(e) => onPickerKey(e, "folder")}
              />
              <InputGroupAddon align="inline-end">
                <HugeiconsIcon icon={Folder01Icon} size={18} />
              </InputGroupAddon>
            </InputGroup>
            <FormError message={errors.documentCount} />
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

          <Field data-invalid={!!balanceteMessage || undefined}>
            <FieldLabel htmlFor={`${id}-balancete`}>
              Balancete mais recente <Required />
            </FieldLabel>
            <input
              ref={balanceteInputRef}
              type="file"
              tabIndex={-1}
              aria-hidden="true"
              accept={BALANCETE_EXTENSIONS.map((e) => `.${e}`).join(",")}
              onChange={handleBalancete}
              className="sr-only"
            />
            <InputGroup className="cursor-pointer" onClick={() => balanceteInputRef.current?.click()}>
              <InputGroupInput
                id={`${id}-balancete`}
                readOnly
                value={balancete?.name ?? ""}
                placeholder="Anexar ficheiro"
                aria-invalid={!!balanceteMessage || undefined}
                className="cursor-pointer"
                onKeyDown={(e) => onPickerKey(e, "balancete")}
              />
              <InputGroupAddon align="inline-end">
                <HugeiconsIcon icon={FileAttachmentIcon} size={18} />
              </InputGroupAddon>
            </InputGroup>
            <FormError message={balanceteMessage} />
          </Field>

          <Field>
            <FieldLabel htmlFor={`${id}-ref`}>Data do balancete</FieldLabel>
            <Input
              id={`${id}-ref`}
              readOnly
              tabIndex={-1}
              value={referenceDate ? formatDate(referenceDate) : ""}
              placeholder="Dia anterior ao início"
            />
            <FieldDescription className="text-[13px]">Calculada a partir do início do período.</FieldDescription>
          </Field>

          <Field className="sm:col-span-2" data-invalid={!!errors.notes || undefined}>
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

        {folder && (
          <div className="mt-5 animate-in rounded-[12px] border border-neutral-200 bg-neutral-50 px-4 py-3 duration-300 fade-in slide-in-from-top-1">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-neutral-600">
              <span className="flex items-center gap-2 font-medium text-night">
                <HugeiconsIcon icon={Folder01Icon} size={17} />
                {folder.accepted.length} documentos · {formatBytes(folder.totalSize)}
              </span>
              <span>
                Compras <strong className="font-medium text-night">{folder.byKind.compras}</strong>
              </span>
              <span>
                Vendas <strong className="font-medium text-night">{folder.byKind.vendas}</strong>
              </span>
              {folder.byKind.sem_tipo > 0 && <span className="text-amber-700">Sem pasta de tipo: {folder.byKind.sem_tipo}</span>}
              {folder.rejected.length > 0 && (
                <span className="flex items-center gap-1.5 text-amber-700" title={`Aceites: ${DOCUMENT_EXTENSIONS.join(", ").toUpperCase()}`}>
                  <HugeiconsIcon icon={Alert02Icon} size={16} />
                  {folder.rejected.length} ignorados (formato)
                </span>
              )}
              <span className="sm:ml-auto">
                {hashing ? (
                  <span className="flex items-center gap-1.5 text-night">
                    <HugeiconsIcon icon={Loading03Icon} size={16} className="animate-spin" />A verificar duplicados {hashed}/
                    {folder.accepted.length}
                  </span>
                ) : duplicates ? (
                  <span className="flex items-center gap-1.5 text-amber-700">
                    <HugeiconsIcon icon={Alert02Icon} size={16} />
                    {duplicates} {duplicates === 1 ? "ficheiro duplicado" : "ficheiros duplicados"}
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-emerald-700">
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} />
                    Sem duplicados
                  </span>
                )}
              </span>
            </div>
            {hashing && folder.accepted.length > 0 && (
              <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-neutral-200">
                <div className="h-full rounded-full bg-brand-500 transition-[width] duration-300" style={{ width: `${(hashed / folder.accepted.length) * 100}%` }} />
              </div>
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
          {!busy && (folder || kind || periodStart || balancete || notes) && (
            <Button type="button" variant="ghost" size="lg" onClick={reset}>
              Limpar
            </Button>
          )}
          <p className="ml-auto hidden text-[13px] text-neutral-500 md:block">
            Formatos: {DOCUMENT_EXTENSIONS.join(", ").toUpperCase()} · balancete em {BALANCETE_EXTENSIONS.join(", ").toUpperCase()}
          </p>
        </div>
      </form>
    </Group>
  );
}
