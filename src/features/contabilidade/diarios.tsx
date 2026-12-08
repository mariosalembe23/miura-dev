"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Book02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Group, td, th, tr } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { JOURNAL_KIND_LABEL } from "@/features/dados/plano-pgc";
import type { Journal } from "@/features/dados/types";
import { cn } from "@/lib/utils";

export function Diarios() {
  const { empresa, journals, docs } = useEmpresaData();
  const { addJournal } = useStore();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [kind, setKind] = useState<Journal["kind"]>("operacoes_diversas");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{2}$/.test(code)) return setError("O código tem 2 algarismos (ex.: 06).");
    if (journals.some((j) => j.code === code)) return setError(`O diário ${code} já existe.`);
    if (!name.trim()) return setError("Indique o nome do diário.");
    addJournal(empresa.id, { code, name: name.trim(), kind });
    toast.success(`Diário ${code} criado`, { description: name.trim() });
    setCode("");
    setName("");
    setError(null);
    setOpen(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button className="h-10" onClick={() => setOpen(true)}>
          <HugeiconsIcon icon={PlusSignIcon} size={17} />
          Novo diário
        </Button>
      </div>
      <Group title="Diários" icon={Book02Icon} count={journals.length} description={empresa.name} bodyClassName="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th className={cn(th, "w-24")}>Código</th>
                <th className={th}>Nome</th>
                <th className={th}>Tipo</th>
                <th className={cn(th, "text-right")}>Documentos no período</th>
              </tr>
            </thead>
            <tbody>
              {[...journals]
                .sort((a, b) => a.code.localeCompare(b.code))
                .map((j) => {
                  const n = docs.filter((d) => d.journal === j.code).length;
                  return (
                    <tr key={j.code} className={tr}>
                      <td className={cn(td, "font-medium tabular-nums")}>{j.code}</td>
                      <td className={td}>{j.name}</td>
                      <td className={cn(td, "text-neutral-600")}>{JOURNAL_KIND_LABEL[j.kind]}</td>
                      <td className={cn(td, "text-right tabular-nums")}>{n || <span className="text-neutral-300">—</span>}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </Group>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={submit} className="space-y-5">
            <DialogHeader>
              <DialogTitle className="text-[18px]">Novo diário</DialogTitle>
              <DialogDescription className="text-[15px]">Use o mesmo código do diário no Primavera.</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-[100px_1fr] gap-3">
              <Field data-invalid={!!error || undefined}>
                <FieldLabel htmlFor="j-code">Código</FieldLabel>
                <Input id="j-code" value={code} maxLength={2} inputMode="numeric" onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="06" />
              </Field>
              <Field>
                <FieldLabel htmlFor="j-name">Nome</FieldLabel>
                <Input id="j-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Importações" />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="j-kind">Tipo</FieldLabel>
              <Select value={kind} onValueChange={(v) => setKind(v as Journal["kind"])}>
                <SelectTrigger id="j-kind" className="h-11 w-full text-[15px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {(Object.keys(JOURNAL_KIND_LABEL) as Journal["kind"][]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {JOURNAL_KIND_LABEL[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            {error && <FieldError>{error}</FieldError>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Criar diário</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
