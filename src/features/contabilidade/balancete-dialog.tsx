"use client";

import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { FileAttachmentIcon } from "@hugeicons/core-free-icons";
import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { BALANCETE_EXTENSIONS, extensionOf } from "@/features/lotes/folder";
import { formatDate, previousDay, formatDateLong } from "@/lib/format";

type Props = {
  open: boolean;
  /** Início do período, quando já é conhecido (fica fixo) */
  periodStart?: string;
  onClose: () => void;
  onSaved?: (referenceDate: string) => void;
};

/** Carregar ou substituir o balancete de um período. */
export function BalanceteDialog({ open, periodStart, onClose, onSaved }: Props) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <BalanceteForm periodStart={periodStart} onClose={onClose} onSaved={onSaved} />
      </DialogContent>
    </Dialog>
  );
}

function BalanceteForm({ periodStart, onClose, onSaved }: Omit<Props, "open">) {
  const { empresa, balancetes } = useEmpresaData();
  const { saveBalancete } = useStore();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [start, setStart] = useState(periodStart ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const referenceDate = start ? previousDay(start) : null;
  const existing = balancetes.find((b) => b.referenceDate === referenceDate);
  const formats = BALANCETE_EXTENSIONS.join(", ").toUpperCase();

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.files?.[0];
    e.target.value = "";
    if (!next) return;
    const ok = (BALANCETE_EXTENSIONS as readonly string[]).includes(extensionOf(next.name));
    setFile(ok ? next : null);
    setFileError(ok ? null : `Formato não suportado. Use ${formats}.`);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!referenceDate) setStartError("Indique o início do período");
    if (!file) setFileError("Escolha o ficheiro do balancete");
    if (!referenceDate || !file) return;
    saveBalancete(empresa.id, referenceDate, file.name);
    toast.success(existing ? "Balancete substituído" : "Balancete carregado", { description: `Saldos a ${formatDateLong(referenceDate)}, à espera de leitura.` });
    onSaved?.(referenceDate);
    onClose();
  }

  return (
    <form onSubmit={submit} noValidate className="min-w-0 space-y-5">
      <DialogHeader>
        <DialogTitle className="text-[18px]">{existing ? "Substituir balancete" : "Carregar balancete"}</DialogTitle>
        <DialogDescription className="text-[15px]">Um por período, com os saldos do dia anterior ao início.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={!!startError || undefined}>
          <FieldLabel htmlFor={`${id}-start`}>Início do período</FieldLabel>
          {periodStart ? (
            <Input id={`${id}-start`} readOnly tabIndex={-1} value={formatDate(periodStart)} />
          ) : (
            <DatePicker
              id={`${id}-start`}
              value={start}
              invalid={!!startError}
              onChange={(v) => {
                setStart(v);
                setStartError(null);
              }}
            />
          )}
          {startError && <FieldError>{startError}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-ref`}>Data do balancete</FieldLabel>
          <Input id={`${id}-ref`} readOnly tabIndex={-1} value={referenceDate ? formatDate(referenceDate) : ""} placeholder="Dia anterior" />
        </Field>
      </div>
      <Field data-invalid={!!fileError || undefined}>
        <FieldLabel htmlFor={`${id}-file`}>Ficheiro</FieldLabel>
        <input ref={inputRef} type="file" tabIndex={-1} aria-hidden="true" className="sr-only" accept={BALANCETE_EXTENSIONS.map((x) => `.${x}`).join(",")} onChange={pick} />
        <InputGroup className="cursor-pointer" onClick={() => inputRef.current?.click()}>
          <InputGroupInput
            id={`${id}-file`}
            readOnly
            value={file?.name ?? ""}
            placeholder={formats}
            aria-invalid={!!fileError || undefined}
            className="cursor-pointer"
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              inputRef.current?.click();
            }}
          />
          <InputGroupAddon align="inline-end">
            <HugeiconsIcon icon={FileAttachmentIcon} size={18} />
          </InputGroupAddon>
        </InputGroup>
        {fileError && <FieldError>{fileError}</FieldError>}
      </Field>
      {existing && (
        <p className="rounded-[10px] border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[14px] text-amber-800">
          Vai substituir <span className="font-medium break-all">{existing.fileName}</span>.
          {existing.confirmedAt ? " Os saldos iniciais terão de ser confirmados de novo." : ""} A alteração fica no histórico.
        </p>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit">{existing ? "Substituir" : "Carregar"}</Button>
      </DialogFooter>
    </form>
  );
}
