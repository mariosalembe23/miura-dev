"use client";

import { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PGC_CLASSES } from "@/features/dados/plano-pgc";
import type { Account } from "@/features/dados/types";
import { cn } from "@/lib/utils";

const LIMIT = 60;

/**
 * Escolha de conta de movimento com pesquisa por código ou designação.
 * O plano do Primavera tem perto de mil contas de movimento: uma lista simples não serve.
 */
export function AccountPicker({ id, value, accounts, onChange, classes }: { id: string; value: string; accounts: Account[]; onChange: (v: string) => void; classes?: string[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const movement = useMemo(
    () => accounts.filter((a) => a.movement && (!a.inactive || a.code === value) && (!classes || classes.includes(a.code[0]))),
    [accounts, value, classes],
  );
  const current = movement.find((a) => a.code === value);
  const q = query.trim().toLowerCase();
  const found = q ? movement.filter((a) => (/^\d+$/.test(q) ? a.code.startsWith(q) : a.name.toLowerCase().includes(q))) : movement;
  const shown = found.slice(0, LIMIT);
  const groups = [...new Set(shown.map((a) => a.code[0]))];

  function pick(code: string) {
    onChange(code);
    setOpen(false);
    setQuery("");
  }

  return (
    <Popover open={open} onOpenChange={(o) => (setOpen(o), o || setQuery(""))}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          className={cn(
            "flex h-11 w-full cursor-pointer items-center gap-2 rounded-[10px] border border-neutral-300 bg-surface px-3.5 text-left text-[15px] outline-none focus-visible:border-brand-500 focus-visible:ring-4 focus-visible:ring-brand-500/15",
            !current && "border-amber-400 bg-amber-50/40",
          )}
        >
          {current ? (
            <>
              <span className="shrink-0 text-neutral-500 tabular-nums">{current.code}</span>
              <span className="min-w-0 flex-1 truncate">{current.name}</span>
            </>
          ) : (
            <span className="min-w-0 flex-1 truncate text-amber-800">{value} — não existe no plano</span>
          )}
          <HugeiconsIcon icon={ArrowDown01Icon} size={16} className="shrink-0 text-neutral-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] min-w-[320px] p-0">
        <div className="flex items-center gap-2 border-b border-neutral-200 px-3">
          <HugeiconsIcon icon={Search01Icon} size={16} className="shrink-0 text-neutral-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && shown[0]) {
                e.preventDefault();
                pick(shown[0].code);
              }
            }}
            placeholder="Código ou designação…"
            aria-label="Pesquisar conta"
            className="h-11 w-full bg-transparent text-[15px] outline-none placeholder:text-neutral-400"
          />
        </div>
        <div role="listbox" aria-label="Contas" className="max-h-80 overflow-y-auto p-1">
          {shown.length === 0 && <p className="px-3 py-6 text-center text-[14px] text-neutral-500">Nenhuma conta de movimento encontrada.</p>}
          {groups.map((g) => (
            <div key={g} role="group" aria-label={`Classe ${g}`}>
              <p className="px-2.5 pt-2 pb-1 text-[12px] font-medium text-neutral-500">
                Classe {g} · {PGC_CLASSES[g]}
              </p>
              {shown
                .filter((a) => a.code[0] === g)
                .map((a) => (
                  <button
                    key={a.code}
                    type="button"
                    role="option"
                    aria-selected={a.code === value}
                    onClick={() => pick(a.code)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-3 rounded-[8px] px-2.5 py-2 text-left text-[14px] hover:bg-neutral-100",
                      a.code === value && "bg-brand-50 text-brand-800",
                    )}
                  >
                    <span className="w-24 shrink-0 text-neutral-500 tabular-nums">{a.code}</span>
                    <span className="min-w-0 flex-1 truncate">{a.name}</span>
                  </button>
                ))}
            </div>
          ))}
          {found.length > LIMIT && (
            <p className="px-3 py-2 text-[13px] text-neutral-500">
              A mostrar {LIMIT} de {found.length}. Escreva o código ou parte da designação para encontrar a conta.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
