"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Note01Icon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { formatKz } from "@/lib/format";
import { cn } from "@/lib/utils";

type IconSvg = typeof Search01Icon;

/* ------------------------------------------------------------------ */
/* Cabeçalho da página                                                 */
/* ------------------------------------------------------------------ */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="intro flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[30px] leading-tight font-medium sm:text-[34px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[16px] text-neutral-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Grupo: contentor cinzento com título + conteúdo branco               */
/* ------------------------------------------------------------------ */

export function Group({
  title,
  icon,
  count,
  description,
  action,
  children,
  delay = 0,
  className,
  bodyClassName,
}: {
  title: string;
  icon?: IconSvg;
  count?: number;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  delay?: number;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn("intro rounded-[16px] border border-neutral-200 bg-neutral-50 p-1.5", className)}
      style={{ "--d": `${delay}ms` } as React.CSSProperties}
    >
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-3 px-2.5 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          {icon && <HugeiconsIcon icon={icon} size={17} className="shrink-0 text-neutral-500" />}
          <h2 className="text-[15px] font-medium">{title}</h2>
          {count !== undefined && (
            <span className="inline-flex items-center gap-1 rounded-[6px] bg-surface px-1.5 py-0.5 text-[12px] text-neutral-500 tabular-nums ring-1 ring-neutral-200">
              <HugeiconsIcon icon={Note01Icon} size={13} />
              {count}
            </span>
          )}
          {description && <span className="hidden truncate text-[13px] text-neutral-500 md:inline">· {description}</span>}
        </div>
        {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
      </div>
      <div className={cn("rounded-[12px] border border-neutral-200 bg-surface", bodyClassName)}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Tabela em grelha (linhas e colunas com contorno)                    */
/* ------------------------------------------------------------------ */

export const th =
  "h-11 border-r border-neutral-200 bg-neutral-50/80 px-3.5 text-left text-[14px] font-medium whitespace-nowrap text-neutral-700 last:border-r-0";
export const td = "h-[52px] border-r border-neutral-100 px-3.5 text-[15px] whitespace-nowrap last:border-r-0";
export const tr = "border-t border-neutral-200 transition-colors hover:bg-neutral-50/70";

/** Cabeçalho de coluna com ícone (como na referência). */
export function Th({ icon, children, className }: { icon?: IconSvg; children: React.ReactNode; className?: string }) {
  return (
    <th scope="col" className={cn(th, className)}>
      <span className="inline-flex items-center gap-2">
        {icon && <HugeiconsIcon icon={icon} size={16} className="text-neutral-500" />}
        {children}
      </span>
    </th>
  );
}

export function EmptyRow({ cols, children }: { cols: number; children: React.ReactNode }) {
  return (
    <tr className="border-t border-neutral-200">
      <td colSpan={cols} className="px-4 py-12 text-center text-[15px] text-neutral-500">
        {children}
      </td>
    </tr>
  );
}

/** Caixa de seleção das linhas. */
export function Checkbox({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={cn(
        "grid size-[18px] shrink-0 cursor-pointer place-items-center rounded-[5px] border transition-colors",
        checked || indeterminate ? "border-brand-500 bg-brand-600 text-white" : "border-neutral-300 bg-surface hover:border-neutral-500",
      )}
    >
      {checked && <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.5} />}
      {indeterminate && !checked && <span className="h-0.5 w-2 rounded-full bg-surface" />}
    </button>
  );
}

/** Rodapé com "1–8 de 18" e páginas. */
export function Pagination({
  page,
  pages,
  total,
  pageSize,
  onPage,
}: {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  onPage: (p: number) => void;
}) {
  if (total <= pageSize) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn =
    "grid size-8 cursor-pointer place-items-center rounded-[8px] text-[13px] tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <nav aria-label="Páginas" className="flex items-center justify-between gap-3 border-t border-neutral-200 px-4 py-2.5">
      <p className="text-[13px] text-neutral-500 tabular-nums">
        {from}–{to} de {total}
      </p>
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => onPage(page - 1)} disabled={page === 1} aria-label="Página anterior" className={cn(btn, "hover:bg-neutral-100")}>
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
        </button>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPage(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(btn, p === page ? "bg-brand-600 text-white" : "hover:bg-neutral-100")}
          >
            {p}
          </button>
        ))}
        <button type="button" onClick={() => onPage(page + 1)} disabled={page === pages} aria-label="Página seguinte" className={cn(btn, "hover:bg-neutral-100")}>
          <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
        </button>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Etiquetas                                                           */
/* ------------------------------------------------------------------ */

/** Etiqueta com contorno e ponto de cor (como "Finance", "HR" na referência). */
export function DotPill({ color, children, muted }: { color: string; children: React.ReactNode; muted?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-2 rounded-[6px] border border-neutral-200 bg-surface px-2.5 text-[14px]",
        muted ? "text-neutral-400" : "text-night",
      )}
    >
      <span aria-hidden="true" className="size-2 rounded-[2px]" style={{ background: color }} />
      {children}
    </span>
  );
}

const TONES = {
  green: "bg-emerald-50 text-emerald-700",
  blue: "bg-brand-50 text-brand-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-600",
  gray: "bg-neutral-100 text-neutral-600",
} as const;

export type Tone = keyof typeof TONES;

/** Etiqueta de estado suave com ícone (como "✓ Active" na referência). */
export function StatusPill({ tone, icon, children, spin }: { tone: Tone; icon?: IconSvg; children: React.ReactNode; spin?: boolean }) {
  return (
    <span className={cn("inline-flex h-7 items-center gap-1.5 rounded-[6px] px-2 text-[14px] font-medium whitespace-nowrap tabular-nums", TONES[tone])}>
      {icon && <HugeiconsIcon icon={icon} size={15} strokeWidth={2} className={cn(spin && "animate-spin")} />}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Separadores sublinhados com ícone                                   */
/* ------------------------------------------------------------------ */

export type TabItem<V extends string> = { value: V; label: string; icon: IconSvg; count?: number };

export function UnderlineTabs<V extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: TabItem<V>[];
  value: V;
  onChange: (v: V) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-6 overflow-x-auto border-b border-neutral-200 [scrollbar-width:none]">
      {tabs.map((t) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(t.value)}
            className={cn(
              "relative inline-flex shrink-0 cursor-pointer items-center gap-2 pb-3 text-[15px] whitespace-nowrap transition-colors",
              on ? "font-medium text-night" : "text-neutral-500 hover:text-night",
            )}
          >
            <HugeiconsIcon icon={t.icon} size={17} />
            {t.label}
            {t.count !== undefined && <span className="text-[13px] text-neutral-400 tabular-nums">{t.count}</span>}
            {on && <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-600" />}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pesquisa da página                                                  */
/* ------------------------------------------------------------------ */

export function SearchField({
  value,
  onChange,
  placeholder = "Pesquisar",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex h-10 w-full items-center gap-2 rounded-[10px] border border-neutral-200 bg-surface px-3 text-[15px] transition-colors focus-within:border-brand-500 sm:w-72",
        className,
      )}
    >
      <HugeiconsIcon icon={Search01Icon} size={17} className="shrink-0 text-neutral-400" />
      <span className="sr-only">{placeholder}</span>
      <input
        data-search
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-neutral-400"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Limpar pesquisa" className="cursor-pointer text-neutral-400 hover:text-night">
          <HugeiconsIcon icon={Cancel01Icon} size={16} />
        </button>
      )}
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Progresso                                                           */
/* ------------------------------------------------------------------ */

/** Barra fina com percentagem. */
export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
        <span className="block h-full rounded-full bg-brand-500 transition-[width] duration-700 ease-out" style={{ width: `${value}%` }} />
      </span>
      <span className="w-9 text-[13px] text-neutral-600 tabular-nums">{value}%</span>
    </span>
  );
}

/** Medidor em traços verticais (como na referência), preenchido pela proporção. */
export function Meter({ value, total, ticks = 18 }: { value: number; total: number; ticks?: number }) {
  const filled = total > 0 ? Math.round((value / total) * ticks) : 0;
  return (
    <span aria-hidden="true" className="flex items-center gap-[3px]">
      {Array.from({ length: ticks }, (_, i) => (
        <span
          key={i}
          className={cn("h-4 w-[5px] rounded-full transition-colors duration-500", i < filled ? "bg-brand-500" : "bg-neutral-200")}
          style={{ transitionDelay: `${i * 20}ms` }}
        />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Cartão de métrica                                                   */
/* ------------------------------------------------------------------ */

/**
 * Métrica (estilo dos cartões de Carregar documentos): contentor cinzento, cartão branco com
 * rótulo e ícone, valor grande, medidor opcional e uma nota em baixo.
 */
export function StatCard({
  label,
  icon,
  value,
  suffix,
  hint,
  meter,
  tone,
  delay = 0,
}: {
  label: string;
  icon: IconSvg;
  value: React.ReactNode;
  /** Texto menor a seguir ao valor (ex.: "Kz") */
  suffix?: string;
  hint?: React.ReactNode;
  /** Medidor em traços: proporção value/total */
  meter?: { value: number; total: number };
  /** Cor do valor quando é preciso chamar a atenção */
  tone?: "red";
  delay?: number;
}) {
  const long = typeof value === "string" && value.length > 9;
  return (
    <div className="intro rounded-[16px] border border-neutral-200 bg-neutral-50 p-1.5" style={{ "--d": `${delay}ms` } as React.CSSProperties}>
      <div className="h-full rounded-[12px] border border-neutral-200 bg-surface p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[14px] text-neutral-500">{label}</span>
          <HugeiconsIcon icon={icon} size={18} className="shrink-0 text-neutral-400" />
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <p className={cn("min-w-0 truncate leading-none font-medium tabular-nums", long ? "text-[26px]" : "text-[32px]", tone === "red" && "text-red-600")}>
            {value}
            {suffix && <span className="ml-1.5 text-[16px] font-normal text-neutral-400">{suffix}</span>}
          </p>
          {meter && <Meter value={meter.value} total={meter.total} ticks={12} />}
        </div>
        {hint && <p className="mt-2.5 truncate text-[13px] text-neutral-500">{hint}</p>}
      </div>
    </div>
  );
}

/** Valor em cêntimos sem o sufixo "Kz" (para usar com `suffix="Kz"`). */
export const kzValue = (cents: number) => formatKz(cents).replace(/ Kz$/, "");
