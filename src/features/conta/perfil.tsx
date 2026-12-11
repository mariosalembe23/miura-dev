"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { ComputerIcon, LockPasswordIcon, SmartPhone01Icon, UserIcon, ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { Group } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Initials } from "@/features/painel/account-menu";
import { useSession } from "@/features/auth/session";

function PasswordInput({ id, value, onChange, invalid }: { id: string; value: string; onChange: (v: string) => void; invalid?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} className="pr-11" autoComplete="new-password" />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? "Esconder palavra-passe" : "Mostrar palavra-passe"}
        className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-[8px] text-neutral-500 hover:bg-neutral-100 hover:text-night"
      >
        <HugeiconsIcon icon={show ? ViewOffIcon : ViewIcon} size={17} />
      </button>
    </div>
  );
}

const SESSIONS = [
  { id: "s1", icon: ComputerIcon, device: "Chrome · macOS", place: "Luanda", when: "Activa agora", current: true },
  { id: "s2", icon: SmartPhone01Icon, device: "Safari · iPhone", place: "Luanda", when: "Há 2 dias", current: false },
];

export function Perfil() {
  const { user } = useSession();
  const [profile, setProfile] = useState({ name: user.name, email: user.email, phone: "+244 923 000 000", license: "OCPCA 00000", role: user.role });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwError, setPwError] = useState<string | null>(null);
  const [sessions, setSessions] = useState(SESSIONS);
  const set = (k: keyof typeof profile) => (e: React.ChangeEvent<HTMLInputElement>) => setProfile((p) => ({ ...p, [k]: e.target.value }));

  // TODO(Supabase): actualizar `contabilistas` e a palavra-passe com Supabase Auth.
  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!profile.name.trim() || !/^\S+@\S+\.\S+$/.test(profile.email)) return toast.error("Verifique o nome e o email.");
    toast.success("Perfil actualizado");
  }
  function savePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!pw.current) return setPwError("Indique a palavra-passe actual.");
    if (pw.next.length < 10) return setPwError("A nova palavra-passe deve ter pelo menos 10 caracteres.");
    if (pw.next !== pw.confirm) return setPwError("As palavras-passe não coincidem.");
    setPwError(null);
    setPw({ current: "", next: "", confirm: "" });
    toast.success("Palavra-passe alterada", { description: "As outras sessões vão pedir para entrar de novo." });
  }

  return (
    <div className="space-y-6">
      <Group title="Dados pessoais" icon={UserIcon}>
        <form onSubmit={saveProfile} className="space-y-5 p-5">
          <div className="flex items-center gap-4">
            <Initials className="size-16 text-[20px]" />
            <div>
              <p className="text-[17px] font-medium">{profile.name || "—"}</p>
              <p className="text-[14px] text-neutral-500">{profile.role}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="p-name">Nome completo</FieldLabel>
              <Input id="p-name" value={profile.name} onChange={set("name")} />
            </Field>
            <Field>
              <FieldLabel htmlFor="p-email">Email</FieldLabel>
              <Input id="p-email" type="email" value={profile.email} onChange={set("email")} />
            </Field>
            <Field>
              <FieldLabel htmlFor="p-phone">Telefone</FieldLabel>
              <Input id="p-phone" value={profile.phone} onChange={set("phone")} />
            </Field>
            <Field>
              <FieldLabel htmlFor="p-license">N.º de inscrição profissional</FieldLabel>
              <Input id="p-license" value={profile.license} onChange={set("license")} />
              <FieldDescription>Aparece no histórico de aprovações.</FieldDescription>
            </Field>
          </div>
          <div className="flex justify-end">
            <Button type="submit">Guardar alterações</Button>
          </div>
        </form>
      </Group>

      <Group title="Palavra-passe" icon={LockPasswordIcon} delay={60}>
        <form onSubmit={savePassword} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field data-invalid={(!!pwError && !pw.current) || undefined}>
              <FieldLabel htmlFor="pw-cur">Actual</FieldLabel>
              <PasswordInput id="pw-cur" value={pw.current} onChange={(v) => setPw((p) => ({ ...p, current: v }))} />
            </Field>
            <Field>
              <FieldLabel htmlFor="pw-new">Nova</FieldLabel>
              <PasswordInput id="pw-new" value={pw.next} onChange={(v) => setPw((p) => ({ ...p, next: v }))} />
            </Field>
            <Field>
              <FieldLabel htmlFor="pw-conf">Confirmar nova</FieldLabel>
              <PasswordInput id="pw-conf" value={pw.confirm} onChange={(v) => setPw((p) => ({ ...p, confirm: v }))} />
            </Field>
          </div>
          {pwError && <FieldError>{pwError}</FieldError>}
          <div className="flex justify-end">
            <Button type="submit" variant="outline">
              Alterar palavra-passe
            </Button>
          </div>
        </form>
      </Group>

      <Group title="Sessões activas" icon={ComputerIcon} count={sessions.length} delay={120}>
        <ul className="divide-y divide-neutral-100">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center gap-3 px-4 py-3.5">
              <span className="grid size-10 place-items-center rounded-[10px] bg-neutral-100 text-neutral-600">
                <HugeiconsIcon icon={s.icon} size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium">{s.device}</p>
                <p className="text-[14px] text-neutral-500">
                  {s.place} · {s.when}
                </p>
              </div>
              {s.current ? (
                <span className="text-[14px] text-emerald-700">Esta sessão</span>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8"
                  onClick={() => {
                    setSessions((prev) => prev.filter((x) => x.id !== s.id));
                    toast.success("Sessão terminada", { description: s.device });
                  }}
                >
                  Terminar
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Group>
    </div>
  );
}
