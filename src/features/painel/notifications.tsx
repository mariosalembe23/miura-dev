"use client";

import Link from "next/link";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Alert02Icon,
  BalanceScaleIcon,
  Cancel01Icon,
  CheckListIcon,
  CheckmarkCircle02Icon,
  Loading03Icon,
  MultiplicationSignCircleIcon,
  Notification03Icon,
  Package01Icon,
  UserAdd01Icon,
  Xls02Icon,
} from "@hugeicons/core-free-icons";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type Day = "Hoje" | "Ontem" | "Esta semana" | "Anteriores";
type Notice = { id: string; day: Day; time: string; icon: typeof Alert02Icon; tone?: "amber" | "red"; title: string; text: string; href: string };

// Notificações de exemplo. Com o Supabase: tabela de notificações por contabilista (RLS),
// geradas pelo worker do pipeline e agrupadas por dia.
const NOTICES: Notice[] = [
  { id: "n1", day: "Hoje", time: "10:12", icon: Loading03Icon, title: "Envio ENV-2026-0014 em processamento", text: "142 documentos de compras de Novembro · etapa de validação.", href: "/documentos/carregar" },
  { id: "n2", day: "Hoje", time: "09:40", icon: Alert02Icon, tone: "amber", title: "Factura sem NIF do emitente", text: "FT 2026/077 · Limpezas Maianga requer revisão.", href: "/revisao?doc=d-106" },
  { id: "n3", day: "Hoje", time: "09:38", icon: MultiplicationSignCircleIcon, tone: "red", title: "Documento não conforme", text: "PF 2026/019 é uma proforma e fica fora dos mapas.", href: "/revisao?doc=d-107" },
  { id: "n4", day: "Ontem", time: "17:55", icon: CheckListIcon, title: "Envio ENV-2026-0013 pronto para revisão", text: "16 documentos de compras aguardam a sua aprovação.", href: "/revisao" },
  { id: "n5", day: "Ontem", time: "17:54", icon: Alert02Icon, tone: "amber", title: "Conta sugerida não existe no plano", text: "FT 2026/1450 · a IA sugere criar a subconta 75.2.34.", href: "/revisao?doc=d-112" },
  { id: "n6", day: "Esta semana", time: "Seg, 11:20", icon: Package01Icon, title: "2 possíveis activos fixos", text: "Computador portátil e ar condicionado · decida depois de aprovar.", href: "/mapas/meios-fixos" },
  { id: "n7", day: "Esta semana", time: "Seg, 09:05", icon: BalanceScaleIcon, title: "Balancete de Outubro por confirmar", text: "Equilibrado, com 1 anomalia por analisar (conta 47.1).", href: "/balancete" },
  { id: "n8", day: "Anteriores", time: "08 nov", icon: Xls02Icon, title: "Mapa de Outubro exportado", text: "receitas-despesas-2026-10.xlsx · 158 linhas.", href: "/exportacao" },
  { id: "n9", day: "Anteriores", time: "02 nov", icon: UserAdd01Icon, title: "Convite pendente", text: "novo.colega@gabinete.ao ainda não aceitou o convite.", href: "/conta/gabinete" },
];

const DAYS: Day[] = ["Hoje", "Ontem", "Esta semana", "Anteriores"];

export function Notifications() {
  const [unread, setUnread] = useState<Set<string>>(() => new Set(["n1", "n2", "n3", "n4", "n5"]));
  const [tab, setTab] = useState<"todas" | "por-ler">("todas");
  const [open, setOpen] = useState(false);

  const visible = tab === "todas" ? NOTICES : NOTICES.filter((n) => unread.has(n.id));
  const read = (id: string) => setUnread((u) => new Set([...u].filter((x) => x !== id)));

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={unread.size ? `Notificações (${unread.size} por ler)` : "Notificações"}
          className="relative grid size-9 cursor-pointer place-items-center rounded-[10px] text-neutral-600 transition-colors outline-none hover:bg-neutral-100 hover:text-night focus-visible:ring-4 focus-visible:ring-brand-500/20 data-[state=open]:bg-neutral-100"
        >
          <HugeiconsIcon icon={Notification03Icon} size={20} />
          {unread.size > 0 && (
            <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] leading-4 font-semibold text-white ring-2 ring-surface">
              {unread.size}
            </span>
          )}
        </button>
      </SheetTrigger>

      <SheetContent side="right" showCloseButton={false} className="gap-0 bg-surface p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-[460px]">
        {/* Cabeçalho */}
        <div className="border-b border-neutral-200 px-6 pt-6 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <SheetTitle className="text-[22px] leading-tight font-semibold">Notificações</SheetTitle>
              <SheetDescription className="mt-1 text-[14px] text-neutral-500">
                {unread.size ? `${unread.size} por ler` : "Está em dia"} · notificações de exemplo
              </SheetDescription>
            </div>
            <SheetClose
              aria-label="Fechar"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-night"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={20} />
            </SheetClose>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <div role="tablist" aria-label="Filtrar" className="inline-flex rounded-[12px] bg-neutral-100 p-1">
              {(
                [
                  ["todas", "Todas"],
                  ["por-ler", `Por ler${unread.size ? ` (${unread.size})` : ""}`],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={tab === value}
                  onClick={() => setTab(value)}
                  className={cn(
                    "h-8 cursor-pointer rounded-[9px] px-3.5 text-[14px] whitespace-nowrap transition-colors",
                    tab === value ? "bg-surface font-medium text-night shadow-[0_1px_2px_rgba(0,0,0,0.08)]" : "text-neutral-600 hover:text-night",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {unread.size > 0 && (
              <button type="button" onClick={() => setUnread(new Set())} className="cursor-pointer text-right text-[14px] font-medium text-brand-700 underline-offset-4 hover:underline">
                Marcar todas como lidas
              </button>
            )}
          </div>
        </div>

        {/* Lista agrupada por dia */}
        <div className="flex-1 overflow-y-auto pb-6">
          {visible.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-8 text-center">
              <span className="grid size-14 place-items-center rounded-full bg-neutral-100">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={24} className="text-night" />
              </span>
              <p className="mt-4 text-[16px] font-medium">Tudo lido</p>
              <p className="mt-1 text-[14px] text-neutral-500">Quando houver novidades, aparecem aqui.</p>
            </div>
          ) : (
            DAYS.map((d) => {
              const items = visible.filter((n) => n.day === d);
              if (!items.length) return null;
              return (
                <section key={d} aria-label={d}>
                  <h3 className="sticky top-0 z-10 bg-surface/95 px-6 pt-5 pb-2 text-[13px] font-medium text-neutral-500 backdrop-blur">{d}</h3>
                  <ul className="px-3">
                    {items.map((n) => {
                      const isUnread = unread.has(n.id);
                      return (
                        <li key={n.id}>
                          <Link
                            href={n.href}
                            onClick={() => {
                              read(n.id);
                              setOpen(false);
                            }}
                            className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-start gap-3 rounded-[12px] px-3 py-3 transition-colors hover:bg-neutral-100"
                          >
                            <span
                              className={cn(
                                "grid size-10 place-items-center rounded-full",
                                n.tone === "amber" ? "bg-amber-50 text-amber-600" : n.tone === "red" ? "bg-red-50 text-red-600" : "bg-neutral-100 text-night",
                              )}
                            >
                              <HugeiconsIcon icon={n.icon} size={19} />
                            </span>
                            <span className="min-w-0 pt-0.5">
                              <span className="flex items-baseline justify-between gap-3">
                                <span className={cn("truncate text-[15px] text-night", isUnread && "font-semibold")}>{n.title}</span>
                                <span className="shrink-0 text-[12px] text-neutral-500 tabular-nums">{n.time}</span>
                              </span>
                              <span className="mt-0.5 block text-[14px] leading-snug text-neutral-600">{n.text}</span>
                            </span>
                            <span aria-label={isUnread ? "Por ler" : undefined} className={cn("mt-2 size-2 rounded-full", isUnread ? "bg-brand-600" : "bg-transparent")} />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
