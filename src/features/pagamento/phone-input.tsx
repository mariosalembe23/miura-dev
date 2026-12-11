"use client";

import { useLayoutEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { AUTH_FIELD } from "@/features/auth/auth-shell";
import { cn } from "@/lib/utils";
import { maskPhone } from "./schema";

type Props = Omit<React.ComponentProps<typeof Input>, "type" | "value" | "onChange" | "ref"> & {
  value: string;
  onChange: (masked: string) => void;
};

/** Telemóvel de Angola: indicativo fixo à esquerda e número em grupos de 3 enquanto se escreve. */
export function PhoneInput({ value, onChange, className, ...props }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);

  // A máscara muda o texto; repõe o cursor onde a pessoa estava a escrever.
  useLayoutEffect(() => {
    if (caret.current === null) return;
    input.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-2 border-r border-neutral-200 px-4 text-[16px] text-neutral-600 tabular-nums">
        <AngolaFlag />
        <span className="sr-only">Angola, indicativo </span>+244
      </span>
      <Input
        ref={input}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="923 456 789"
        value={value}
        onChange={(e) => {
          const typed = e.target.value;
          const at = e.target.selectionStart ?? typed.length;
          const masked = maskPhone(typed);
          caret.current = at >= typed.length ? masked.length : maskPhone(typed.slice(0, at)).length;
          onChange(masked);
        }}
        className={cn(AUTH_FIELD, "pl-[118px] tabular-nums", className)}
        {...props}
      />
    </div>
  );
}

/** Bandeira em SVG: os emojis de bandeiras não aparecem no Windows. */
function AngolaFlag() {
  return (
    <svg viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-[3px]" aria-hidden>
      <path fill="#ce1126" d="M0 0h24v8H0z" />
      <path fill="#0a0a0a" d="M0 8h24v8H0z" />
      <g fill="none" stroke="#f9d616" strokeLinecap="round">
        <path strokeWidth="1.3" d="M11.6 4.1a4 4 0 1 1-1.9 7.2" />
        <path strokeWidth="1.1" d="m9.2 8.6 5.6 3.4" />
      </g>
      <path fill="#f9d616" d="m11.3 5.6.5 1.3 1.4.1-1.1.9.4 1.4-1.2-.8-1.2.8.4-1.4-1.1-.9 1.4-.1z" />
    </svg>
  );
}
