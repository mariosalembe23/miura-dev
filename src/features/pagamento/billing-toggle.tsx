"use client";

import { RadioGroup } from "radix-ui";
import { cn } from "@/lib/utils";
import { FREE_MONTHS, type Billing } from "./plans";

const LABEL: Record<Billing, string> = { mensal: "Mensal", anual: "Anual" };

/** Alterna entre preços mensais e anuais, no site e no pagamento. */
export function BillingToggle({ value, onChange, className }: { value: Billing; onChange: (b: Billing) => void; className?: string }) {
  return (
    <RadioGroup.Root
      value={value}
      onValueChange={(v) => onChange(v as Billing)}
      orientation="horizontal"
      aria-label="Período de pagamento"
      className={cn("relative grid h-13 grid-cols-2 rounded-[14px] bg-neutral-200/70 p-1", className)}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[10px] bg-white shadow-[0_1px_3px_rgba(14,14,16,0.14)] transition-transform duration-300 ease-out motion-reduce:transition-none",
          value === "anual" && "translate-x-full",
        )}
      />
      {(Object.keys(LABEL) as Billing[]).map((b) => (
        <RadioGroup.Item
          key={b}
          value={b}
          className={cn(
            "relative flex cursor-pointer items-center justify-center gap-2 rounded-[10px] px-3 text-[15px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25",
            value === b ? "text-night" : "text-neutral-600 hover:text-night",
          )}
        >
          {LABEL[b]}
          {b === "anual" && <span className="rounded-[6px] bg-brand-600 px-1.5 py-0.5 text-[12px] text-white">{FREE_MONTHS} meses grátis</span>}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
