"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Book02Icon, File02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { EmptyRow, Group, UnderlineTabs, td, th, tr, type TabItem } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmpresaData, useStore } from "@/features/dados/store";
import type { Journal } from "@/features/dados/types";
import { cn } from "@/lib/utils";

type View = "diarios" | "documentos";

/** Linhas com altura livre: a observação e a lista de documentos podem ocupar várias linhas. */
const cell = "h-auto py-3.5";

const byCode = (a: { code: string }, b: { code: string }) => a.code.localeCompare(b.code);

export function Diarios() {
  const { empresa, journals, docs } = useEmpresaData();
  const [view, setView] = useState<View>("diarios");
  const [dialog, setDialog] = useState<null | "diario" | { journal: string }>(null);

  const sorted = [...journals].sort(byCode);
  const documents = sorted.flatMap((j) => j.documents.map((d) => ({ ...d, journal: j })));
  const tabs: TabItem<View>[] = [
    { value: "diarios", label: "Mapa de diários", icon: Book02Icon, count: journals.length },
    { value: "documentos", label: "Mapa de documentos", icon: File02Icon, count: documents.length },
  ];
  const missing = sorted.filter((j) => j.documents.length === 0).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <UnderlineTabs label="Diários ou documentos" tabs={tabs} value={view} onChange={setView} />
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" className="h-10" onClick={() => setDialog({ journal: "" })}>
            <HugeiconsIcon icon={PlusSignIcon} size={17} />
            Novo documento
          </Button>
          <Button className="h-10" onClick={() => setDialog("diario")}>
            <HugeiconsIcon icon={PlusSignIcon} size={17} />
            Novo diário
          </Button>
        </div>
      </div>

      {missing > 0 && (
        <p className="rounded-[12px] border border-amber-200 bg-amber-50 px-4 py-3 text-[14px] text-amber-900">
          {missing} {missing === 1 ? "diário ainda não tem" : "diários ainda não têm"} tipos de documento registados. Acrescente-os com os códigos do Primavera: até lá, o
          campo Documento do mapa de lançamento fica em falta nesses diários.
        </p>
      )}

      {view === "diarios" ? (
        <Group title="Diários" icon={Book02Icon} count={journals.length} description={empresa.name} bodyClassName="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse">
              <thead>
                <tr>
                  <th className={cn(th, "w-24")}>Número</th>
                  <th className={th}>Diário</th>
                  <th className={th}>Observação</th>
                  <th className={th}>Documentos</th>
                  <th className={cn(th, "text-right")}>Lançamentos</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((j) => {
                  const n = docs.filter((d) => d.journal === j.code).length;
                  return (
                    <tr key={j.code} className={cn(tr, "align-top")}>
                      <td className={cn(td, cell, "font-medium tabular-nums")}>{j.code}</td>
                      <td className={cn(td, cell, "font-medium")}>{j.name}</td>
                      <td className={cn(td, cell, "min-w-56 whitespace-normal text-neutral-600")}>{j.note || <span className="text-neutral-400">Sem observação</span>}</td>
                      <td className={cn(td, cell)}>
                        {j.documents.length > 0 ? (
                          <ul className="space-y-1">
                            {j.documents.map((d) => (
                              <li key={d.code} className="flex gap-2">
                                <span className="font-medium tabular-nums">{d.code}</span>
                                <span className="text-neutral-600">{d.name}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDialog({ journal: j.code })}
                            className="cursor-pointer text-[14px] font-medium text-brand-600 underline-offset-4 hover:underline"
                          >
                            Acrescentar documento
                          </button>
                        )}
                      </td>
                      <td className={cn(td, cell, "text-right tabular-nums")}>{n || <span className="text-neutral-300">—</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Group>
      ) : (
        <Group title="Documentos" icon={File02Icon} count={documents.length} description="tipos de documentos contabilísticos" bodyClassName="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse">
              <thead>
                <tr>
                  <th className={cn(th, "w-28")}>Documento</th>
                  <th className={th}>Descrição</th>
                  <th className={cn(th, "w-24")}>Diário</th>
                  <th className={th}>Nome do diário</th>
                </tr>
              </thead>
              <tbody>
                {documents.length === 0 ? (
                  <EmptyRow cols={4}>Ainda não há documentos registados.</EmptyRow>
                ) : (
                  documents.map((d) => (
                    <tr key={d.code} className={tr}>
                      <td className={cn(td, "font-medium tabular-nums")}>{d.code}</td>
                      <td className={td}>{d.name}</td>
                      <td className={cn(td, "tabular-nums")}>{d.journal.code}</td>
                      <td className={cn(td, "text-neutral-600")}>{d.journal.name}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Group>
      )}

      <p className="text-[13px] text-neutral-500">
        Lista de partida tirada do Primavera Professional V10 (AKZ). Confirme os códigos com a configuração da empresa no Primavera.
      </p>

      <Dialog open={dialog === "diario"} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">{dialog === "diario" && <JournalForm journals={journals} onDone={() => setDialog(null)} />}</DialogContent>
      </Dialog>
      <Dialog open={typeof dialog === "object" && dialog !== null} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          {typeof dialog === "object" && dialog !== null && <DocumentForm journals={sorted} initialJournal={dialog.journal} onDone={() => setDialog(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function JournalForm({ journals, onDone }: { journals: Journal[]; onDone: () => void }) {
  const { empresa } = useEmpresaData();
  const { addJournal } = useStore();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{2}$/.test(code)) return setError("O número do diário tem 2 algarismos.");
    if (journals.some((j) => j.code === code)) return setError(`O diário ${code} já existe.`);
    if (!name.trim()) return setError("Indique o nome do diário.");
    addJournal(empresa.id, { code, name: name.trim(), note: note.trim(), documents: [] });
    toast.success(`Diário ${code} criado`, { description: name.trim() });
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <DialogHeader>
        <DialogTitle className="text-[18px]">Novo diário</DialogTitle>
        <DialogDescription className="text-[15px]">Use o mesmo número e nome do diário no Primavera.</DialogDescription>
      </DialogHeader>
      <div className="grid grid-cols-[100px_1fr] gap-3">
        <Field data-invalid={!!error || undefined}>
          <FieldLabel htmlFor="j-code">Número</FieldLabel>
          <Input id="j-code" value={code} maxLength={2} inputMode="numeric" onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="00" />
        </Field>
        <Field>
          <FieldLabel htmlFor="j-name">Nome</FieldLabel>
          <Input id="j-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do diário" />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="j-note">Observação</FieldLabel>
        <Input id="j-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder="Operações que entram neste diário" />
      </Field>
      {error && <FieldError>{error}</FieldError>}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit">Criar diário</Button>
      </DialogFooter>
    </form>
  );
}

function DocumentForm({ journals, initialJournal, onDone }: { journals: Journal[]; initialJournal: string; onDone: () => void }) {
  const { empresa } = useEmpresaData();
  const { addJournalDocument } = useStore();
  const [journal, setJournal] = useState(initialJournal);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const taken = new Map(journals.flatMap((j) => j.documents.map((d) => [d.code, j.code] as const)));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!journal) return setError("Escolha o diário a que o documento pertence.");
    if (!/^\d{3}$/.test(code)) return setError("O código do documento tem 3 algarismos.");
    if (taken.has(code)) return setError(`O documento ${code} já existe no diário ${taken.get(code)}.`);
    if (!name.trim()) return setError("Indique a descrição do documento.");
    addJournalDocument(empresa.id, journal, { code, name: name.trim() });
    toast.success(`Documento ${code} criado`, { description: `${name.trim()} · diário ${journal}` });
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <DialogHeader>
        <DialogTitle className="text-[18px]">Novo documento</DialogTitle>
        <DialogDescription className="text-[15px]">Tipo de documento contabilístico, com o código usado no Primavera.</DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel htmlFor="d-journal">Diário</FieldLabel>
        <Select value={journal} onValueChange={setJournal}>
          <SelectTrigger id="d-journal" className="w-full">
            <SelectValue placeholder="Seleccionar o diário" />
          </SelectTrigger>
          <SelectContent position="popper" className="max-h-72">
            {journals.map((j) => (
              <SelectItem key={j.code} value={j.code}>
                {j.code} {j.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <div className="grid grid-cols-[100px_1fr] gap-3">
        <Field data-invalid={!!error || undefined}>
          <FieldLabel htmlFor="d-code">Código</FieldLabel>
          <Input id="d-code" value={code} maxLength={3} inputMode="numeric" onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder={journal ? `${journal}0` : "000"} />
        </Field>
        <Field>
          <FieldLabel htmlFor="d-name">Descrição</FieldLabel>
          <Input id="d-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Descrição do documento" />
        </Field>
      </div>
      {error && <FieldError>{error}</FieldError>}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit">Criar documento</Button>
      </DialogFooter>
    </form>
  );
}
