"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, SidebarLeft01Icon } from "@hugeicons/core-free-icons";
import { Logo, LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS, activeHref, type NavItem, type NavSection } from "./navigation";
import { AccountMenu } from "./account-menu";

function Item({ item, active, collapsed, badge, onNavigate }: { item: NavItem; active: boolean; collapsed: boolean; badge?: number; onNavigate?: () => void }) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        "relative flex h-10 items-center gap-3 rounded-[10px] px-3 text-[15px] transition-colors",
        collapsed && "mx-auto w-10 justify-center px-0",
        active
          ? "border border-neutral-200 bg-surface font-medium text-night shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          : "text-neutral-700 hover:bg-neutral-900/[0.04] hover:text-night",
      )}
    >
      <HugeiconsIcon icon={item.icon} size={19} className={cn("shrink-0", active ? "text-night" : "text-neutral-500")} />
      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
      {collapsed && badge ? <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-brand-600 ring-2 ring-app" /> : null}
      {!collapsed && badge ? (
        <span className="rounded-[6px] bg-brand-600 px-2 text-[12px] leading-5 font-medium text-white tabular-nums">{badge}</span>
      ) : null}
    </Link>
  );
}

function Section({ section, first, collapsed, pendingReview, onNavigate }: { section: NavSection; first: boolean; collapsed: boolean; pendingReview: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  const current = activeHref(pathname);
  const [open, setOpen] = useState(true);
  const hasActive = section.items.some((i) => i.href === current);
  const expanded = open || hasActive;

  return (
    <div className={cn(!first && "mt-4 border-t border-neutral-300/60 pt-4")}>
      {!collapsed && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={expanded}
          className="flex w-full cursor-pointer items-center gap-1.5 px-1 pb-1.5 text-[13px] text-neutral-500 hover:text-night"
        >
          {!first && <HugeiconsIcon icon={ArrowDown01Icon} size={14} className={cn("transition-transform", !expanded && "-rotate-90")} />}
          {section.title}
        </button>
      )}
      {expanded && (
        <div className="space-y-0.5">
          {section.items.map((item) => (
            <Item
              key={item.href}
              item={item}
              active={item.href === current}
              collapsed={collapsed}
              badge={item.badge === "review" ? pendingReview : undefined}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Conteúdo da barra lateral (também usado na gaveta do telemóvel). */
export function SidebarBody({
  collapsed = false,
  onCollapse,
  onNavigate,
  pendingReview,
}: {
  collapsed?: boolean;
  onCollapse?: (v: boolean) => void;
  onNavigate?: () => void;
  pendingReview: number;
}) {
  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex items-center",
          collapsed ? "mx-auto size-12 justify-center" : "h-14 gap-2 px-2",
        )}
      >
        <Link
          href="/painel"
          onClick={onNavigate}
          aria-label="MIURA — Painel"
          className={cn("flex items-center", collapsed ? "justify-center" : "min-w-0 flex-1")}
        >
          {collapsed ? <LogoMark className="h-[18px] text-night" /> : <Logo className="h-[22px] text-night" />}
        </Link>
        {!collapsed && onCollapse && (
          <button
            type="button"
            onClick={() => onCollapse(true)}
            aria-label="Recolher barra lateral"
            className="grid size-8 cursor-pointer place-items-center rounded-[8px] text-neutral-500 hover:bg-neutral-900/[0.05] hover:text-night"
          >
            <HugeiconsIcon icon={SidebarLeft01Icon} size={18} />
          </button>
        )}
      </div>
      {collapsed && onCollapse && (
        <button
          type="button"
          onClick={() => onCollapse(false)}
          aria-label="Expandir barra lateral"
          className="mx-auto mt-2 grid size-9 cursor-pointer place-items-center rounded-[8px] text-neutral-500 hover:bg-neutral-900/[0.04] hover:text-night"
        >
          <HugeiconsIcon icon={SidebarLeft01Icon} size={18} className="rotate-180" />
        </button>
      )}

      <nav aria-label="Navegação principal" className="scroll-quiet mt-5 flex-1 overflow-y-auto">
        {NAV_SECTIONS.map((s, i) => (
          <Section key={s.title} section={s} first={i === 0} collapsed={collapsed} pendingReview={pendingReview} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className={cn("mt-4 border-t border-neutral-300/60 pt-3", collapsed && "flex justify-center")}>
        <AccountMenu compact={collapsed} />
      </div>
    </div>
  );
}
