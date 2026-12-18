"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  length?: number;
  invalid?: boolean;
  autoFocus?: boolean;
  className?: string;
};

/**
 * Código de N algarismos em quadrados. Por baixo há um único campo real (colar, apagar,
 * preenchimento automático do SMS/email e leitores de ecrã funcionam como num campo normal).
 */
export function OtpInput({ id, value, onChange, length = 6, invalid, autoFocus, className }: Props) {
  const [focused, setFocused] = useState(false);
  const digits = value.replace(/\D/g, "").slice(0, length);
  const active = Math.min(digits.length, length - 1);

  return (
    <div className={cn("relative flex w-fit gap-2", className)}>
      {Array.from({ length }, (_, i) => {
        const filled = i < digits.length;
        const current = focused && i === active;
        return (
          <div
            key={i}
            aria-hidden="true"
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-[10px] border bg-surface text-[20px] font-medium text-night tabular-nums transition-[border-color,box-shadow]",
              invalid ? "border-red-500 bg-red-50/40" : current ? "border-brand-500 ring-4 ring-brand-500/15" : filled ? "border-neutral-400" : "border-neutral-300",
            )}
          >
            {digits[i] ?? (current ? <span className="h-5 w-px animate-pulse bg-night" /> : null)}
          </div>
        );
      })}
      <input
        id={id}
        value={digits}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={length}
        autoFocus={autoFocus}
        aria-invalid={invalid || undefined}
        aria-label={`Código de ${length} algarismos`}
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
      />
    </div>
  );
}
