"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const EVENT = "miura-shortcuts";

/** Abre o quadro de atalhos (a partir de qualquer sítio). */
export function openShortcuts() {
  window.dispatchEvent(new Event(EVENT));
}

export const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ["⌘", "K"], label: "Pesquisar documentos" },
  { keys: ["/"], label: "Pesquisar documentos" },
  { keys: ["?"], label: "Mostrar os atalhos" },
  { keys: ["Enter"], label: "Guardar o campo em edição (revisão)" },
  { keys: ["Esc"], label: "Fechar painéis e menus" },
];

export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-grid h-7 min-w-7 place-items-center rounded-[7px] border border-neutral-200 bg-neutral-50 px-1.5 font-sans text-[13px] text-neutral-700 shadow-[0_1px_0_var(--color-neutral-200)]">
      {children}
    </kbd>
  );
}

export function ShortcutsList() {
  return (
    <ul className="divide-y divide-neutral-100">
      {SHORTCUTS.map((s) => (
        <li key={s.keys.join("+") + s.label} className="flex items-center justify-between gap-4 py-2.5 text-[15px]">
          {s.label}
          <span className="flex gap-1">
            {s.keys.map((k) => (
              <Kbd key={k}>{k}</Kbd>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Quadro de atalhos: abre com "?" ou a partir do menu da conta. */
export function ShortcutsDialog() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable);
      if (e.key === "?" && !typing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener(EVENT, show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(EVENT, show);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[18px]">Atalhos de teclado</DialogTitle>
          <DialogDescription className="text-[15px]">Trabalhe mais depressa sem largar o teclado.</DialogDescription>
        </DialogHeader>
        <ShortcutsList />
      </DialogContent>
    </Dialog>
  );
}
