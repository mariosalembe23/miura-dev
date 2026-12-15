"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDownLeft01Icon, ArrowUpRight01Icon, DeliveryTruck01Icon, PackageIcon, UserMultipleIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export const MAP_TABS = [
  { href: "/mapas/fornecedores", label: "Fornecedores", icon: DeliveryTruck01Icon },
  { href: "/mapas/clientes", label: "Clientes", icon: UserMultipleIcon },
  { href: "/mapas/receitas", label: "Receitas", icon: ArrowUpRight01Icon },
  { href: "/mapas/despesas", label: "Despesas", icon: ArrowDownLeft01Icon },
  { href: "/mapas/imobilizados", label: "Imobilizados", icon: PackageIcon },
] as const;

/** Separadores entre os mapas (cada um tem o seu endereço). */
export function MapTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Mapas" className="flex gap-6 overflow-x-auto border-b border-neutral-200 [scrollbar-width:none]">
      {MAP_TABS.map((t) => {
        const on = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-2 pb-3 text-[15px] whitespace-nowrap transition-colors",
              on ? "font-medium text-night" : "text-neutral-500 hover:text-night",
            )}
          >
            <HugeiconsIcon icon={t.icon} size={17} />
            {t.label}
            {on && <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-600" />}
          </Link>
        );
      })}
    </nav>
  );
}
