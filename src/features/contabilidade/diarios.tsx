"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Book02Icon, File02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { EmptyRow, Group, StatusPill, UnderlineTabs, td, th, tr, type TabItem } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmpresaData, useStore } from "@/features/dados/store";
import type { Journal, JournalDocument } from "@/features/dados/types";
import { cn } from "@/lib/utils";

type View = "diarios" | "documentos";

/** Linhas com altura livre: a observação e a lista de documentos podem ocupar várias linhas. */
const cell = "h-auto py-3.5";

const byCode = (a: { code: string }, b: { code: string }) => a.code.localeCompare(b.code);

export function Diarios() {
  const { empresa, journals, docs } = useEmpresaData();
  const [view, setView] = useState<View>("diarios");
  const [dialog, setDialog] = useState<null | "diario" | { journal: string }>(null);
  const [editJournal, setEditJournal] = useState<Journal | null>(null);
  const [editDoc, setEditDoc] = useState<(JournalDocument & { journal: string }) | null>(null);
  const { updateJournalDocument } = useStore();

  function toggleDoc(journal: string, d: JournalDocument) {
    updateJournalDocument(empresa.id, journal, d.code, { inactive: !d.inactive });
    toast.success(d.inactive ? `Documento ${d.code} reactivado` : `Documento ${d.code} desactivado`, {
      description: d.inactive ? "Volta a poder ser escolhido na classificação." : "Deixa de ser proposto. Os lançamentos já feitos mantêm-no.",
    });
  }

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
            <table className="w-full min-w-[960px] border-collapse">
              <thead>
                <tr>
                  <th className={cn(th, "w-24")}>Número</th>
                  <th className={th}>Diário</th>
                  <th className={th}>Observação</th>
                  <th className={th}>Documentos</th>
                  <th className={cn(th, "text-right")}>Lançamentos</th>
                  <th className={cn(th, "text-right")}>Acções</th>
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
                              <li key={d.code} className={cn("flex gap-2", d.inactive && "text-neutral-400 line-through")}>
                                <span className="font-medium tabular-nums">{d.code}</span>
                                <span className={d.inactive ? "" : "text-neutral-600"}>{d.name}</span>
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
                      <td className={cn(td, cell, "text-right")}>
                        <Button size="sm" variant="ghost" onClick={() => setEditJournal(j)}>
                          Editar
                        </Button>
                      </td>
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
            <table className="w-full min-w-[820px] border-collapse">
              <thead>
                <tr>
                  <th className={cn(th, "w-28")}>Documento</th>
                  <th className={th}>Descrição</th>
                  <th className={cn(th, "w-24")}>Diário</th>
                  <th className={th}>Nome do diário</th>
                  <th className={th}>Estado</th>
                  <th className={cn(th, "text-right")}>Acções</th>
                </tr>
              </thead>
              <tbody>
                {documents.length === 0 ? (
                  <EmptyRow cols={6}>Ainda não há documentos registados.</EmptyRow>
                ) : (
                  documents.map((d) => (
                    <tr key={d.code} className={cn(tr, d.inactive && "text-neutral-400")}>
                      <td className={cn(td, "font-medium tabular-nums")}>{d.code}</td>
                      <td className={td}>{d.name}</td>
                      <td className={cn(td, "tabular-nums")}>{d.journal.code}</td>
                      <td className={cn(td, "text-neutral-600")}>{d.journal.name}</td>
                      <td className={td}>{d.inactive ? <StatusPill tone="gray">Desactivado</StatusPill> : <StatusPill tone="green">Activo</StatusPill>}</td>
                      <td className={cn(td, "text-right")}>
                        <span className="inline-flex gap-1">
                          <Button size="sm" variant="ghost" onClick={() => setEditDoc({ code: d.code, name: d.name, inactive: d.inactive, journal: d.journal.code })}>
                            Editar
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => toggleDoc(d.journal.code, d)}>
                            {d.inactive ? "Reactivar" : "Desactivar"}
                          </Button>
                        </span>
                      </td>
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
      <Dialog open={!!editJournal} onOpenChange={(o) => !o && setEditJournal(null)}>
        <DialogContent className="sm:max-w-md">{editJournal && <JournalForm key={editJournal.code} journals={journals} editing={editJournal} onDone={() => setEditJournal(null)} />}</DialogContent>
      </Dialog>
      <Dialog open={!!editDoc} onOpenChange={(o) => !o && setEditDoc(null)}>
        <DialogContent className="sm:max-w-md">{editDoc && <EditDocumentForm key={editDoc.code} document={editDoc} onDone={() => setEditDoc(null)} />}</DialogContent>
      </Dialog>
      <Dialog open={typeof dialog === "object" && dialog !== null} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          {typeof dialog === "object" && dialog !== null && <DocumentForm journals={sorted} initialJournal={dialog.journal} onDone={() => setDialog(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function JournalForm({ journals, editing, onDone }: { journals: Journal[]; editing?: Journal; onDone: () => void }) {
  const { empresa } = useEmpresaData();
  const { addJournal, updateJournal } = useStore();
  const [code, setCode] = useState(editing?.code ?? "");
  const [name, setName] = useState(editing?.name ?? "");
  const [note, setNote] = useState(editing?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) {
      if (!name.trim()) return setError("Indique o nome do diário.");
      updateJournal(empresa.id, editing.code, { name: name.trim(), note: note.trim() });
      toast.success(`Diário ${editing.code} actualizado`, { description: "A alteração fica no histórico." });
      return onDone();
    }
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
        <DialogTitle className="text-[18px]">{editing ? `Editar diário ${editing.code}` : "Novo diário"}</DialogTitle>
        <DialogDescription className="text-[15px]">
          {editing ? "O número não muda: os lançamentos já feitos continuam a apontar para ele." : "Use o mesmo número e nome do diário no Primavera."}
        </DialogDescription>
      </DialogHeader>
      <div className="grid grid-cols-[100px_1fr] gap-3">
        <Field data-invalid={!!error || undefined}>
          <FieldLabel htmlFor="j-code">Número</FieldLabel>
          <Input id="j-code" value={code} maxLength={2} inputMode="numeric" disabled={!!editing} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="00" />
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
        <Button type="submit">{editing ? "Guardar" : "Criar diário"}</Button>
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

function EditDocumentForm({ document, onDone }: { document: JournalDocument & { journal: string }; onDone: () => void }) {
  const { empresa } = useEmpresaData();
  const { updateJournalDocument } = useStore();
  const [name, setName] = useState(document.name);
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Indique a descrição do documento.");
    updateJournalDocument(empresa.id, document.journal, document.code, { name: name.trim() });
    toast.success(`Documento ${document.code} actualizado`, { description: "A alteração fica no histórico." });
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <DialogHeader>
        <DialogTitle className="text-[18px]">Editar documento {document.code}</DialogTitle>
        <DialogDescription className="text-[15px]">Diário {document.journal}. O código não muda.</DialogDescription>
      </DialogHeader>
      <Field data-invalid={!!error || undefined}>
        <FieldLabel htmlFor="d-edit-name">Descrição</FieldLabel>
        <Input id="d-edit-name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!error} />
        {error && <FieldError>{error}</FieldError>}
      </Field>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit">Guardar</Button>
      </DialogFooter>
    </form>
  );
}
