"use client";

import { useState } from "react";
import { toast } from "sonner";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckListIcon, ComputerIcon, GlobeIcon, Moon02Icon, PaintBoardIcon, Sun03Icon, Xls02Icon } from "@hugeicons/core-free-icons";
import { Group } from "@/components/kit";
import { Switch } from "@/components/ui/switch";
import { setTheme, useTheme, type Theme } from "@/components/theme";
import { TOLERANCE_CENTS } from "@/lib/rules/money";
import { formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TwoFactor } from "./two-factor";

const THEMES: { value: Theme; label: string; icon: typeof Sun03Icon }[] = [
  { value: "light", label: "Claro", icon: Sun03Icon },
  { value: "dark", label: "Escuro", icon: Moon02Icon },
  { value: "system", label: "Igual ao sistema", icon: ComputerIcon },
];

function ToggleRow({ label, text, checked, onChange }: { label: string; text: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3.5">
      <span>
        <span className="block text-[15px] font-medium">{label}</span>
        <span className="block text-[14px] text-neutral-500">{text}</span>
      </span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

export function Definicoes() {
  const theme = useTheme();
  const [prefs, setPrefs] = useState({ next: true, onlyApproved: false, confirmIssues: true });
  const set = (k: keyof typeof prefs) => (v: boolean) => {
    setPrefs((p) => ({ ...p, [k]: v }));
    toast.success("Definição guardada");
  };

  return (
    <div className="space-y-6">
      <Group title="Aparência" icon={PaintBoardIcon}>
        <div role="radiogroup" aria-label="Tema" className="grid gap-3 p-4 sm:grid-cols-3">
          {THEMES.map((t) => {
            const on = theme === t.value;
            return (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setTheme(t.value)}
                className={cn(
                  "flex cursor-pointer flex-col gap-3 rounded-[12px] border p-3 text-left transition-colors",
                  on ? "border-brand-500 ring-4 ring-brand-500/15" : "border-neutral-200 hover:border-neutral-300",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-20 gap-1.5 overflow-hidden rounded-[8px] border p-1.5",
                    t.value === "dark" ? "border-[#2d2d33] bg-[#0b0b0d]" : t.value === "light" ? "border-[#e5e5e5] bg-[#efeeea]" : "border-[#e5e5e5] bg-[linear-gradient(90deg,#efeeea_50%,#0b0b0d_50%)]",
                  )}
                >
                  <span className={cn("w-1/4 rounded-[4px]", t.value === "dark" ? "bg-[#151518]" : "bg-[#ffffff]/70")} />
                  <span className={cn("flex-1 rounded-[4px] p-1.5", t.value === "dark" ? "bg-[#151518]" : "bg-[#ffffff]")}>
                    <span className="block h-1.5 w-1/2 rounded-full bg-[#4f46e5]" />
                    <span className={cn("mt-1.5 block h-1.5 w-3/4 rounded-full", t.value === "dark" ? "bg-[#2d2d33]" : "bg-[#e5e5e5]")} />
                  </span>
                </span>
                <span className="flex items-center gap-2 text-[15px] font-medium">
                  <HugeiconsIcon icon={t.icon} size={17} className="text-neutral-500" />
                  {t.label}
                </span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Revisão" icon={CheckListIcon} delay={60}>
        <div className="divide-y divide-neutral-100">
          <ToggleRow label="Avançar depois de aprovar" text="Mostra a opção de abrir o documento seguinte por rever." checked={prefs.next} onChange={set("next")} />
          <ToggleRow
            label="Confirmar aprovações com questões"
            text="Pede confirmação antes de aprovar um documento que requer revisão."
            checked={prefs.confirmIssues}
            onChange={set("confirmIssues")}
          />
        </div>
      </Group>

      <Group title="Exportação" icon={Xls02Icon} delay={120}>
        <ToggleRow label="Só aprovados por defeito" text="Os mapas abrem com o filtro “Só aprovados” activo." checked={prefs.onlyApproved} onChange={set("onlyApproved")} />
      </Group>

      <TwoFactor delay={180} />

      <Group title="Região e formatos" icon={GlobeIcon} delay={240}>
        <dl className="grid gap-4 p-4 text-[15px] sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Língua", "Português (Angola)"],
            ["Moeda", "Kwanza (Kz)"],
            ["Números", formatKz(123456789)],
            ["Datas", "dd/mm/aaaa"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-[13px] text-neutral-500">{k}</dt>
              <dd className="tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="border-t border-neutral-100 px-4 py-3 text-[14px] text-neutral-500">
          Tolerância de arredondamento nas verificações: {formatKz(TOLERANCE_CENTS)}.
        </p>
      </Group>
    </div>
  );
}
