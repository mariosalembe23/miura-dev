"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckListIcon, Menu01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { EmpresaSwitcher } from "@/features/empresas/empresa-switcher";
import { breadcrumbFor } from "./navigation";
import { Notifications } from "./notifications";
import { ThemeToggle } from "@/components/theme";
import { SidebarBody } from "./sidebar";

function MobileNav({ pendingReview }: { pendingReview: number }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Abrir navegação"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] text-neutral-600 hover:bg-neutral-100 hover:text-night lg:hidden"
        >
          <HugeiconsIcon icon={Menu01Icon} size={20} />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] bg-app p-3 sm:max-w-[300px]">
        <SheetTitle className="sr-only">Navegação</SheetTitle>
        <SheetDescription className="sr-only">Páginas do MIURA</SheetDescription>
        <SidebarBody pendingReview={pendingReview} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

function GlobalSearch() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <form action="/documentos" role="search" className="w-full max-w-[420px]">
      <label className="flex h-10 items-center gap-2 rounded-[10px] bg-neutral-900/[0.05] px-3 text-[15px] transition-colors focus-within:bg-surface focus-within:ring-1 focus-within:ring-neutral-300">
        <HugeiconsIcon icon={Search01Icon} size={17} className="shrink-0 text-neutral-500" />
        <span className="sr-only">Pesquisar documentos</span>
        <input
          ref={ref}
          name="q"
          type="search"
          placeholder="Pesquisar facturas, NIF, fornecedores…"
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-neutral-500"
        />
        <kbd className="hidden text-[12px] text-neutral-400 sm:block">⌘K</kbd>
      </label>
    </form>
  );
}

export function Topbar({ pendingReview }: { pendingReview: number }) {
  const pathname = usePathname();
  const crumb = breadcrumbFor(pathname);

  // O espaço livre depende da barra lateral, por isso o caminho e "por rever" seguem a largura do topo.
  return (
    <header className="@container sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-neutral-200 lg:rounded-t-[16px] bg-surface/90 px-4 backdrop-blur sm:px-8">
      <MobileNav pendingReview={pendingReview} />
      <nav aria-label="Caminho" className="hidden shrink-0 items-center gap-1 text-[14px] @min-[820px]:flex">
        <span className="rounded-[8px] bg-neutral-100 px-2.5 py-1 text-neutral-500">{crumb.section}</span>
        <span className="px-0.5 text-neutral-400">/</span>
        <span className="rounded-[8px] bg-neutral-100 px-2.5 py-1 font-medium text-night">{crumb.page}</span>
      </nav>
      <div className="flex min-w-0 flex-1 justify-center">
        <GlobalSearch />
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <Link
          href="/revisao"
          className="hidden h-9 items-center gap-2 rounded-[10px] px-2.5 text-[14px] text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-night @min-[1040px]:inline-flex"
        >
          <HugeiconsIcon icon={CheckListIcon} size={18} />
          <span className="font-medium text-night tabular-nums">{pendingReview}</span> por rever
        </Link>
        <ThemeToggle />
        <Notifications />
        <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-neutral-200 sm:block" />
        <EmpresaSwitcher />
      </div>
    </header>
  );
}
