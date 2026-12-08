"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useEmpresa } from "./empresa-context";
import { IVA_REGIME_LABEL } from "./data";

function Mark({ name, active }: { name: string; active?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-[7px] text-[12px] font-semibold",
        active ? "bg-brand-600 text-white" : "bg-neutral-100 text-night",
      )}
    >
      {name.slice(0, 1)}
    </span>
  );
}

export function EmpresaSwitcher() {
  const { empresas, current, select } = useEmpresa();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger className="flex h-10 max-w-60 cursor-pointer items-center gap-2.5 rounded-[10px] border border-neutral-200 bg-surface pr-2.5 pl-1.5 text-[14px] font-medium transition-colors outline-none hover:border-neutral-400 focus-visible:ring-4 focus-visible:ring-brand-500/20 data-[state=open]:border-neutral-400">
        <Mark name={current.name} active />
        <span key={current.id} className="hidden truncate sm:block">
          {current.name}
        </span>
        <HugeiconsIcon icon={UnfoldMoreIcon} size={16} className="shrink-0 text-neutral-500" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-80">
        <DropdownMenuLabel className="px-3 pt-2 pb-1 text-[12px] font-normal text-neutral-500">Empresas</DropdownMenuLabel>
        {empresas.map((e) => {
          const active = e.id === current.id;
          return (
            <DropdownMenuItem key={e.id} onSelect={() => select(e.id)}>
              <Mark name={e.name} active={active} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium">{e.name}</span>
                <span className="block text-[12px] text-neutral-500">
                  NIF {e.nif} · {IVA_REGIME_LABEL[e.ivaRegime]}
                </span>
              </span>
              {active && <HugeiconsIcon icon={Tick02Icon} size={16} />}
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/empresas">
            <span className="grid size-7 place-items-center rounded-[7px] border border-dashed border-neutral-300">
              <HugeiconsIcon icon={Add01Icon} size={14} />
            </span>
            Registar nova empresa
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
