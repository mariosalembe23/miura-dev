"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { AUTH_FIELD } from "./auth-shell";
import { passwordStrength } from "./password-strength";

type Props = Omit<React.ComponentProps<typeof Input>, "type" | "id" | "value"> & {
  id: string;
  value: string;
  /** Mostra o indicador circular de força dentro do campo (criação de conta). */
  strength?: boolean;
};

/** Campo de palavra-passe com opção de a mostrar; `children` (erro) fica logo abaixo do campo. */
export function PasswordInput({ id, value, strength, className, children, ...props }: Props) {
  const [show, setShow] = useState(false);
  return (
    <>
      <div className="relative">
        <Input id={id} value={value} type={show ? "text" : "password"} className={cn(AUTH_FIELD, strength && "pr-13", className)} {...props} />
        {strength && <StrengthRing password={value} />}
      </div>
      {children}
      <label htmlFor={`${id}-show`} className="mt-1 flex w-fit cursor-pointer items-center gap-2.5 text-[15px] text-neutral-600 select-none">
        <Checkbox id={`${id}-show`} checked={show} onCheckedChange={(v) => setShow(v === true)} />
        Mostrar a palavra-passe
      </label>
    </>
  );
}

const RING = { vazia: "text-transparent", fraca: "text-red-500", média: "text-amber-500", forte: "text-emerald-500" };

function StrengthRing({ password }: { password: string }) {
  const { value, level } = passwordStrength(password);
  const text = level === "vazia" ? "Por preencher" : `Palavra-passe ${level}`;
  return (
    <span
      role="meter"
      aria-label="Força da palavra-passe"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={text}
      title={text}
      className="absolute top-1/2 right-4 -translate-y-1/2"
    >
      <svg viewBox="0 0 24 24" className="block size-6 -rotate-90" fill="none" strokeWidth={3} aria-hidden>
        <circle cx="12" cy="12" r="9.5" className="stroke-neutral-200" />
        <circle
          cx="12"
          cy="12"
          r="9.5"
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={100 - value}
          strokeLinecap="round"
          stroke="currentColor"
          className={cn("transition-[stroke-dashoffset,color] duration-300 motion-reduce:transition-none", RING[level])}
        />
      </svg>
    </span>
  );
}
