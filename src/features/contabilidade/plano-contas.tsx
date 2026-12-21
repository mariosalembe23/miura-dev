"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { BookOpen01Icon, Download04Icon, InformationCircleIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { EmptyRow, Group, SearchField, StatusPill, td, th, tr } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmpresaData, useStore } from "@/features/dados/store";
import { PGC_CLASSES, accountDepth, compareAccounts, parentCode } from "@/features/dados/plano-pgc";
import type { Account } from "@/features/dados/types";
import { cn } from "@/lib/utils";

const NATURE_LABEL = { devedora: "Devedora", credora: "Credora", mista: "Mista" } as const;

function EditAccountDialog({ account, empresaId, onClose }: { account: Account | null; empresaId: string; onClose: () => void }) {
  const { updateAccount } = useStore();
  const [name, setName] = useState(account?.name ?? "");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!account) return;
    if (!name.trim()) return setError("Indique a designação.");
    updateAccount(empresaId, account.code, { name: name.trim() });
    toast.success(`Conta ${account.code} actualizada`, { description: "A alteração fica no histórico." });
    onClose();
  }

  return (
    <Dialog open={!!account} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="space-y-5">
          <DialogHeader>
            <DialogTitle className="text-[18px]">Editar conta {account?.code}</DialogTitle>
            <DialogDescription className="text-[15px]">O código não muda: os lançamentos já feitos continuam a apontar para ele.</DialogDescription>
          </DialogHeader>
          <Field data-invalid={!!error || undefined}>
            <FieldLabel htmlFor="acc-edit-name">Designação</FieldLabel>
            <Input id="acc-edit-name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!error} />
            {error && <FieldError className="text-[13px]">{error}</FieldError>}
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">Guardar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function NewAccountDialog({ open, onOpenChange, accounts, empresaId }: { open: boolean; onOpenChange: (v: boolean) => void; accounts: Account[]; empresaId: string }) {
  const { addAccount } = useStore();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const parent = code.length >= 3 ? parentCode(code, accounts) : null;
  const parentAcc = accounts.find((a) => a.code === parent);
  const exists = accounts.some((a) => a.code === code);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{3,10}$/.test(code)) return setError("Use 3 a 10 algarismos, sem pontos, como no Primavera.");
    if (exists) return setError(`A conta ${code} já existe.`);
    if (!parentAcc) return setError("Não há conta-mãe para este código no plano.");
    if (!name.trim()) return setError("Indique a designação.");
    addAccount(empresaId, { code, name: name.trim(), nature: parentAcc.nature, movement: true, custom: true });
    toast.success(`Conta ${code} criada`, { description: `${name.trim()} · em ${parentAcc.code} ${parentAcc.name}` });
    setCode("");
    setName("");
    setError(null);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="space-y-5">
          <DialogHeader>
            <DialogTitle className="text-[18px]">Nova subconta</DialogTitle>
            <DialogDescription className="text-[15px]">Crie a subconta com o mesmo código que tem no Primavera, para que os mapas usem os mesmos códigos.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-[160px_1fr] gap-3">
            <Field data-invalid={!!error || undefined}>
              <FieldLabel htmlFor="acc-code">Código</FieldLabel>
              <Input
                id="acc-code"
                value={code}
                onChange={(e) => (setCode(e.target.value.replace(/\D/g, "").slice(0, 10)), setError(null))}
                inputMode="numeric"
                placeholder="75225"
                className="tabular-nums"
                aria-invalid={!!error || undefined}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="acc-name">Designação</FieldLabel>
              <Input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Transportes de mercadorias" />
            </Field>
          </div>
          {error ? (
            <FieldError>{error}</FieldError>
          ) : (
            <FieldDescription>
              {exists
                ? `A conta ${code} já existe.`
                : parentAcc
                  ? `Conta-mãe: ${parentAcc.code} ${parentAcc.name} · natureza ${NATURE_LABEL[parentAcc.nature].toLowerCase()}.`
                  : "Escreva o código: a conta-mãe é encontrada no plano."}
            </FieldDescription>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">Criar conta</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PlanoContas() {
  const { empresa, accounts, docs } = useEmpresaData();
  const [query, setQuery] = useState("");
  const [klass, setKlass] = useState("todas");
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const { updateAccount } = useStore();

  function toggleActive(a: Account) {
    const used = usage.get(a.code) ?? 0;
    updateAccount(empresa.id, a.code, { inactive: !a.inactive });
    toast.success(a.inactive ? `Conta ${a.code} reactivada` : `Conta ${a.code} desactivada`, {
      description: a.inactive
        ? "Volta a aceitar lançamentos."
        : used
          ? `Deixa de aparecer nas sugestões. ${used} ${used === 1 ? "documento já a usa e passa" : "documentos já a usam e passam"} a requerer revisão.`
          : "Deixa de aparecer nas sugestões. Fica no plano e no histórico.",
    });
  }

  const usage = new Map<string, number>();
  for (const d of docs) for (const c of new Set([d.mainAccount, d.vatAccount, d.partyAccount])) usage.set(c, (usage.get(c) ?? 0) + 1);

  const classes = Object.entries(PGC_CLASSES).map(([code, name]) => ({ code, name }));
  const codeSet = new Set(accounts.map((a) => a.code));
  const q = query.trim().toLowerCase();
  const rows = [...accounts]
    .sort((a, b) => compareAccounts(a.code, b.code))
    .filter((a) => (klass === "todas" || a.code[0] === klass) && (!q || (/^\d+$/.test(q) ? a.code.startsWith(q) : a.name.toLowerCase().includes(q))));
  const custom = accounts.filter((a) => a.custom).length;

  return (
    <div className="space-y-5">
      <div className="intro flex items-start gap-3 rounded-[12px] border border-brand-100 bg-brand-50/60 px-4 py-3 text-[14px] text-brand-800">
        <HugeiconsIcon icon={InformationCircleIcon} size={18} className="mt-0.5 shrink-0" />
        <p>
          Plano de contas da empresa no Primavera (PGC angolano, Decreto n.º 82/01), com os mesmos códigos, sem pontos. A classificação só pode usar contas
          de movimento deste plano. As designações estão como o Primavera as exporta, por vezes cortadas.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchField value={query} onChange={setQuery} placeholder="Código ou designação…" className="sm:w-80" />
          <Select value={klass} onValueChange={setKlass}>
            <SelectTrigger aria-label="Classe" className="h-10 w-full text-[14px] sm:w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="todas">Todas as classes</SelectItem>
              {classes.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  Classe {c.code} · {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-10" onClick={() => toast.info("Importação do Primavera", { description: "Disponível quando o formato de exportação do plano estiver confirmado." })}>
            <HugeiconsIcon icon={Download04Icon} size={17} />
            Importar do Primavera
          </Button>
          <Button className="h-10" onClick={() => setDialog(true)}>
            <HugeiconsIcon icon={PlusSignIcon} size={17} />
            Nova subconta
          </Button>
        </div>
      </div>

      <Group title="Plano de contas" icon={BookOpen01Icon} count={accounts.length} description={`${empresa.name}${custom ? ` · ${custom} personalizadas` : ""}`} bodyClassName="overflow-hidden" delay={80}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] border-collapse">
            <thead>
              <tr>
                <th className={cn(th, "w-[34%]")}>Código e designação</th>
                <th className={th}>Natureza</th>
                <th className={th}>Tipo</th>
                <th className={th}>Origem</th>
                <th className={cn(th, "text-right")}>Documentos</th>
                <th className={cn(th, "text-right")}>Acções</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <EmptyRow cols={6}>Nenhuma conta encontrada.</EmptyRow>
              ) : (
                rows.map((a) => {
                  const depth = accountDepth(a.code, codeSet);
                  return (
                    <tr key={a.code} className={cn(tr, depth === 0 && "bg-neutral-50/60", a.inactive && "text-neutral-400")}>
                      <td className={td}>
                        <span className="flex items-center gap-3" style={{ paddingLeft: q ? 0 : depth * 20 }}>
                          <span className={cn("w-20 shrink-0 tabular-nums", depth === 0 ? "font-semibold" : "text-neutral-500")}>{a.code}</span>
                          <span className={cn(depth <= 1 && "font-medium", !a.movement && depth > 1 && "text-neutral-700")}>{a.name}</span>
                        </span>
                      </td>
                      <td className={cn(td, "text-neutral-600")}>{NATURE_LABEL[a.nature]}</td>
                      <td className={td}>
                        {a.inactive ? <StatusPill tone="gray">Desactivada</StatusPill> : a.movement ? <span>Movimento</span> : <span className="text-neutral-500">Agregadora</span>}
                      </td>
                      <td className={td}>{a.custom ? <StatusPill tone="blue">Personalizada</StatusPill> : <span className="text-neutral-500">Primavera</span>}</td>
                      <td className={cn(td, "text-right tabular-nums")}>{usage.get(a.code) ?? <span className="text-neutral-300">—</span>}</td>
                      <td className={cn(td, "text-right")}>
                        <span className="inline-flex gap-1">
                          {a.custom && (
                            <Button size="sm" variant="ghost" onClick={() => setEditing(a)}>
                              Editar
                            </Button>
                          )}
                          {a.movement && (
                            <Button size="sm" variant="ghost" onClick={() => toggleActive(a)}>
                              {a.inactive ? "Reactivar" : "Desactivar"}
                            </Button>
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Group>

      <NewAccountDialog open={dialog} onOpenChange={setDialog} accounts={accounts} empresaId={empresa.id} />
      <EditAccountDialog key={editing?.code ?? "none"} account={editing} empresaId={empresa.id} onClose={() => setEditing(null)} />
    </div>
  );
}
