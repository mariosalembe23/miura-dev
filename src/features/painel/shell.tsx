"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useEmpresaData } from "@/features/dados/store";
import { SidebarBody } from "./sidebar";
import { Topbar } from "./topbar";
import { ShortcutsDialog } from "./shortcuts";
import { useSession } from "@/features/auth/session";
import { FirstSetup } from "@/features/auth/first-setup";

/** Estrutura: barra lateral sobre o fundo + conteúdo num painel com contorno. Sem barra lateral (ecrãs pequenos), o conteúdo ocupa o ecrã todo. */
export function Shell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pendingReview = useEmpresaData().docs.filter((d) => d.review !== "aprovado").length;
  const { setup, sessionKey } = useSession();

  // Enquanto faltar confirmar o email, registar a empresa ou enviar o balancete, o painel fica à espera.
  if (setup) return <FirstSetup key={sessionKey} setup={setup} />;

  return (
    <div className="flex min-h-dvh overflow-x-clip lg:gap-2 lg:p-2">
      <aside
        className={cn(
          "sticky top-2 hidden h-[calc(100dvh-16px)] shrink-0 flex-col overflow-hidden px-1.5 py-1.5 transition-[width] duration-300 lg:flex",
          collapsed ? "w-[72px]" : "w-[272px]",
        )}
      >
        <SidebarBody collapsed={collapsed} onCollapse={setCollapsed} pendingReview={pendingReview} />
      </aside>
      <main className="min-w-0 flex-1 bg-surface lg:rounded-[16px] lg:border lg:border-neutral-200">
        <Topbar pendingReview={pendingReview} />
        <div className="px-4 pt-8 pb-12 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-[1240px]">{children}</div>
        </div>
      </main>
      <ShortcutsDialog />
    </div>
  );
}
