"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Building03Icon,
  Calendar03Icon,
  CheckmarkCircle02Icon,
  File02Icon,
  Location01Icon,
  PlusSignIcon,
  Tag01Icon,
} from "@hugeicons/core-free-icons";
import { Group, StatusPill, Th, td, th, tr } from "@/components/kit";
import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/features/dados/store";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useEmpresa } from "./empresa-context";
import { II_REGIME_LABEL, IVA_REGIME_LABEL, type Empresa, type IiRegime, type IvaRegime } from "./data";
import { empresaSchema, type EmpresaInput } from "./schema";

type Errors = Partial<Record<keyof EmpresaInput, string>>;

const EMPTY = { name: "", nif: "", activity: "", purpose: "", ivaRegime: "geral" as IvaRegime, iiRegime: "geral" as IiRegime, address: "", startDate: "" };

function RegisterSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { add, select } = useEmpresa();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const set = <K extends keyof typeof EMPTY>(k: K, value: (typeof EMPTY)[K]) => {
    setV((p) => ({ ...p, [k]: value }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  // TODO(Supabase): Server Action que cria a empresa, o plano de contas padrão e o membro (RLS).
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = empresaSchema.safeParse(v);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof EmpresaInput] ??= issue.message;
      setErrors(next);
      return;
    }
    const empresa = add(parsed.data);
    select(empresa.id);
    toast.success(`${empresa.name} registada`, { description: "Plano de contas e diários criados a partir da configuração padrão PGC." });
    setV(EMPTY);
    onOpenChange(false);
  }

  const err = (k: keyof EmpresaInput) => errors[k] && <FieldError className="text-[13px]">{errors[k]}</FieldError>;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-[560px]">
        <form onSubmit={submit} className="flex h-full flex-col" noValidate>
          <SheetHeader className="border-b border-neutral-200 px-5 pt-5 pb-4">
            <SheetTitle className="text-[19px]">Registar empresa</SheetTitle>
            <SheetDescription>Dados da certidão comercial, do NIF e do enquadramento fiscal.</SheetDescription>
          </SheetHeader>
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            <Field data-invalid={!!errors.name || undefined}>
              <FieldLabel htmlFor="e-name">Firma / denominação social</FieldLabel>
              <Input id="e-name" value={v.name} onChange={(e) => set("name", e.target.value)} placeholder="Ex.: Kianda Comércio, Lda" aria-invalid={!!errors.name} />
              <FieldDescription>Conforme a Certidão do Registo Comercial.</FieldDescription>
              {err("name")}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.nif || undefined}>
                <FieldLabel htmlFor="e-nif">NIF</FieldLabel>
                <Input id="e-nif" inputMode="numeric" value={v.nif} onChange={(e) => set("nif", e.target.value)} placeholder="5417038291" aria-invalid={!!errors.nif} />
                {err("nif")}
              </Field>
              <Field data-invalid={!!errors.startDate || undefined}>
                <FieldLabel htmlFor="e-start">Início de actividade</FieldLabel>
                <DatePicker id="e-start" value={v.startDate} onChange={(d) => set("startDate", d)} invalid={!!errors.startDate} />
                {err("startDate")}
              </Field>
            </div>
            <Field data-invalid={!!errors.activity || undefined}>
              <FieldLabel htmlFor="e-act">Ramo de actividade</FieldLabel>
              <Input id="e-act" value={v.activity} onChange={(e) => set("activity", e.target.value)} placeholder="Ex.: Comércio por grosso de produtos alimentares" aria-invalid={!!errors.activity} />
              {err("activity")}
            </Field>
            <Field data-invalid={!!errors.purpose || undefined}>
              <FieldLabel htmlFor="e-purpose">Objecto social</FieldLabel>
              <Textarea id="e-purpose" rows={3} value={v.purpose} onChange={(e) => set("purpose", e.target.value)} aria-invalid={!!errors.purpose} />
              <FieldDescription>Usado pela classificação para distinguir mercadorias de outros gastos.</FieldDescription>
              {err("purpose")}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="e-iva">Regime do IVA</FieldLabel>
                <Select value={v.ivaRegime} onValueChange={(x) => set("ivaRegime", x as IvaRegime)}>
                  <SelectTrigger id="e-iva" className="h-11 w-full text-[15px]">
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
                <FieldLabel htmlFor="e-ii">Imposto Industrial</FieldLabel>
                <Select value={v.iiRegime} onValueChange={(x) => set("iiRegime", x as IiRegime)}>
                  <SelectTrigger id="e-ii" className="h-11 w-full text-[15px]">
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
            </div>
            <Field data-invalid={!!errors.address || undefined}>
              <FieldLabel htmlFor="e-addr">Endereço</FieldLabel>
              <Input id="e-addr" value={v.address} onChange={(e) => set("address", e.target.value)} placeholder="Rua, n.º, bairro, município, província" aria-invalid={!!errors.address} />
              {err("address")}
            </Field>
            <p className="rounded-[10px] bg-neutral-50 px-3 py-2.5 text-[14px] text-neutral-600">
              O plano de contas e os diários partem da configuração padrão PGC e podem ser personalizados depois para corresponder ao Primavera.
            </p>
          </div>
          <SheetFooter className="flex-row justify-end gap-2 border-t border-neutral-200 px-5 py-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">Registar empresa</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

function ProfileSheet({ empresa, onClose }: { empresa: Empresa | null; onClose: () => void }) {
  const { current, select } = useEmpresa();
  const e = empresa;
  const rows: [string, string, typeof Tag01Icon][] = e
    ? [
        ["NIF", e.nif, Tag01Icon],
        ["Ramo de actividade", e.activity, Building03Icon],
        ["Objecto social", e.purpose, File02Icon],
        ["Regime do IVA", IVA_REGIME_LABEL[e.ivaRegime], Tag01Icon],
        ["Imposto Industrial", II_REGIME_LABEL[e.iiRegime], Tag01Icon],
        ["Endereço", e.address, Location01Icon],
        ["Início de actividade", formatDate(e.startDate), Calendar03Icon],
      ]
    : [];
  return (
    <Sheet open={!!e} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-[520px]">
        {e && (
          <>
            <SheetHeader className="border-b border-neutral-200 px-5 pt-5 pb-4">
              <SheetTitle className="text-[19px]">{e.name}</SheetTitle>
              <SheetDescription>Perfil contabilístico e fiscal</SheetDescription>
            </SheetHeader>
            <dl className="flex-1 divide-y divide-neutral-100 overflow-y-auto px-5">
              {rows.map(([k, val, icon]) => (
                <div key={k} className="flex gap-3 py-3.5">
                  <HugeiconsIcon icon={icon} size={17} className="mt-0.5 shrink-0 text-neutral-400" />
                  <div className="min-w-0">
                    <dt className="text-[13px] text-neutral-500">{k}</dt>
                    <dd className="text-[15px]">{val}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <SheetFooter className="border-t border-neutral-200 px-5 py-4">
              {current.id === e.id ? (
                <p className="flex items-center gap-2 text-[14px] text-emerald-700">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} /> Empresa em que está a trabalhar
                </p>
              ) : (
                <Button
                  onClick={() => {
                    select(e.id);
                    toast.info(`A trabalhar em ${e.name}`);
                    onClose();
                  }}
                >
                  Trabalhar nesta empresa
                </Button>
              )}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function EmpresasPage() {
  const { empresas, current } = useEmpresa();
  const { docs, batches } = useStore();
  const [registering, setRegistering] = useState(false);
  const [profile, setProfile] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button className="h-10" onClick={() => setRegistering(true)}>
          <HugeiconsIcon icon={PlusSignIcon} size={17} />
          Registar empresa
        </Button>
      </div>
      <Group title="Empresas" icon={Building03Icon} count={empresas.length} description="a que tem acesso" bodyClassName="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse">
            <thead>
              <tr>
                <Th icon={Building03Icon}>Firma</Th>
                <Th icon={Tag01Icon}>NIF</Th>
                <th className={th}>Ramo de actividade</th>
                <th className={th}>IVA</th>
                <th className={th}>Imposto Industrial</th>
                <th className={cn(th, "text-right")}>Envios</th>
                <th className={cn(th, "text-right")}>Por rever</th>
                <th className={th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {empresas.map((e) => {
                const pending = docs.filter((d) => d.empresaId === e.id && d.review !== "aprovado").length;
                return (
                  <tr key={e.id} className={cn(tr, "cursor-pointer")} onClick={() => setProfile(e.id)}>
                    <td className={cn(td, "font-medium")}>{e.name}</td>
                    <td className={cn(td, "tabular-nums")}>{e.nif}</td>
                    <td className={cn(td, "max-w-[260px] truncate text-neutral-600")}>{e.activity}</td>
                    <td className={td}>{IVA_REGIME_LABEL[e.ivaRegime]}</td>
                    <td className={td}>{II_REGIME_LABEL[e.iiRegime]}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{batches.filter((b) => b.empresaId === e.id).length}</td>
                    <td className={cn(td, "text-right tabular-nums")}>{pending || <span className="text-neutral-300">—</span>}</td>
                    <td className={td}>{e.id === current.id ? <StatusPill tone="blue">Em uso</StatusPill> : <span className="text-neutral-500">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Group>
      <RegisterSheet open={registering} onOpenChange={setRegistering} />
      <ProfileSheet empresa={empresas.find((e) => e.id === profile) ?? null} onClose={() => setProfile(null)} />
    </div>
  );
}
