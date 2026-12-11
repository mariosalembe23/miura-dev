"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { Briefcase01Icon, InformationCircleIcon, UserAdd01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Group, StatusPill, td, th, tr } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEmpresa } from "@/features/empresas/empresa-context";
import { useSession } from "@/features/auth/session";
import { getPlan, PER, planPrice } from "@/features/pagamento/plans";
import { formatAmount } from "@/lib/format";
import { cn } from "@/lib/utils";

type Role = "responsavel" | "contabilista";
type Member = { id: string; name: string; email: string; role: Role; empresas: string[]; status: "activo" | "convidado" };

const ROLE_LABEL: Record<Role, string> = { responsavel: "Responsável do gabinete", contabilista: "Contabilista" };

export function Gabinete() {
  const { user } = useSession();
  const plan = getPlan(user.subscription.plan);
  const price = planPrice(plan, user.subscription.billing);
  const { empresas } = useEmpresa();
  const [members, setMembers] = useState<Member[]>([
    { id: "m1", name: user.name, email: user.email, role: "responsavel", empresas: empresas.map((e) => e.id), status: "activo" },
    { id: "m2", name: "Rui Manuel", email: "rui.manuel@gabinete.ao", role: "contabilista", empresas: ["emp-1", "emp-3"], status: "activo" },
    { id: "m3", name: "—", email: "novo.colega@gabinete.ao", role: "contabilista", empresas: ["emp-2"], status: "convidado" },
  ]);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("contabilista");
  const [access, setAccess] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  // TODO(Supabase): convite por email e linhas em `membros_empresa` (base do RLS).
  function invite(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Indique um email válido.");
    if (members.some((m) => m.email === email)) return setError("Este email já faz parte do gabinete.");
    if (access.length === 0) return setError("Escolha pelo menos uma empresa.");
    setMembers((prev) => [...prev, { id: crypto.randomUUID(), name: "—", email, role, empresas: access, status: "convidado" }]);
    toast.success("Convite enviado", { description: email });
    setEmail("");
    setAccess([]);
    setError(null);
    setOpen(false);
  }

  return (
    <div className="space-y-6">
      <Group title="Gabinete" icon={Briefcase01Icon}>
        <dl className="grid gap-4 p-5 text-[15px] sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-[13px] text-neutral-500">Nome</dt>
            <dd>{user.office ?? "Sem gabinete"}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-neutral-500">NIF</dt>
            <dd className="tabular-nums">5000000000</dd>
          </div>
          <div>
            <dt className="text-[13px] text-neutral-500">Empresas acompanhadas</dt>
            <dd className="tabular-nums">{empresas.length}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-neutral-500">Plano</dt>
            <dd className="tabular-nums">
              {plan.name}
              {price !== null && ` · ${formatAmount(price)} ${PER[user.subscription.billing]}`}
            </dd>
          </div>
        </dl>
      </Group>

      <Group
        title="Membros"
        icon={UserGroupIcon}
        count={members.length}
        delay={60}
        action={
          <Button size="sm" className="h-8" onClick={() => setOpen(true)}>
            <HugeiconsIcon icon={UserAdd01Icon} size={15} />
            Convidar
          </Button>
        }
        bodyClassName="overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr>
                <th className={th}>Nome</th>
                <th className={th}>Email</th>
                <th className={th}>Papel</th>
                <th className={th}>Acesso a empresas</th>
                <th className={th}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className={tr}>
                  <td className={cn(td, "font-medium")}>{m.name}</td>
                  <td className={cn(td, "text-neutral-600")}>{m.email}</td>
                  <td className={td}>{ROLE_LABEL[m.role]}</td>
                  <td className={cn(td, "max-w-[280px] truncate")}>
                    {m.role === "responsavel" ? "Todas" : m.empresas.map((id) => empresas.find((e) => e.id === id)?.name ?? id).join(", ")}
                  </td>
                  <td className={td}>{m.status === "activo" ? <StatusPill tone="green">Activo</StatusPill> : <StatusPill tone="amber">Convite pendente</StatusPill>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Group>

      <p className="flex items-start gap-2 text-[14px] text-neutral-500">
        <HugeiconsIcon icon={InformationCircleIcon} size={16} className="mt-0.5 shrink-0" />
        Cada contabilista só vê as empresas a que tem acesso. Permissões mais finas por gabinete chegam numa fase seguinte.
      </p>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={invite} className="space-y-5">
            <DialogHeader>
              <DialogTitle className="text-[18px]">Convidar colega</DialogTitle>
              <DialogDescription className="text-[15px]">Recebe um email para criar a conta e só vê as empresas escolhidas.</DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel htmlFor="inv-email">Email</FieldLabel>
              <Input id="inv-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@gabinete.ao" />
            </Field>
            <Field>
              <FieldLabel htmlFor="inv-role">Papel</FieldLabel>
              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger id="inv-role" className="h-11 w-full text-[15px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="contabilista">{ROLE_LABEL.contabilista}</SelectItem>
                  <SelectItem value="responsavel">{ROLE_LABEL.responsavel}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <fieldset>
              <legend className="mb-2 text-[14px] text-neutral-700">Empresas</legend>
              <div className="space-y-1">
                {empresas.map((e) => {
                  const on = access.includes(e.id);
                  return (
                    <label key={e.id} className={cn("flex cursor-pointer items-center gap-3 rounded-[10px] border px-3 py-2.5 text-[15px] transition-colors", on ? "border-brand-300 bg-brand-50/60" : "border-neutral-200 hover:bg-neutral-50")}>
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => setAccess((prev) => (on ? prev.filter((x) => x !== e.id) : [...prev, e.id]))}
                        className="size-4 accent-[var(--color-brand-600)]"
                      />
                      {e.name}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            {error && <FieldError>{error}</FieldError>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Enviar convite</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
