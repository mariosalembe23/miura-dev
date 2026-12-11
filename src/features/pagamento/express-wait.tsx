"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { AUTH_TITLE } from "@/features/auth/auth-shell";
import { cn } from "@/lib/utils";
import { EXPRESS_SECONDS, simulatedAcceptance } from "./provider";

type Props = {
  phone: string;
  heading: React.RefObject<HTMLHeadingElement | null>;
  details: React.ReactNode;
  onConfirmed: () => void;
  onBack: () => void;
};

/** Pedido enviado para o telemóvel: conta o tempo para aceitar e permite reenviar quando expira. */
export function ExpressWait({ phone, heading, details, onConfirmed, onBack }: Props) {
  const [left, setLeft] = useState(EXPRESS_SECONDS);
  const [attempt, setAttempt] = useState(0);
  const done = useRef(false);
  const expired = left === 0;

  const tick = useEffectEvent((elapsed: number) => {
    if (done.current) return;
    const accepted = simulatedAcceptance(phone);
    if (accepted !== null && elapsed >= accepted) {
      done.current = true;
      return onConfirmed();
    }
    setLeft(Math.max(0, EXPRESS_SECONDS - Math.floor(elapsed)));
  });

  // Conta a partir da hora de envio, para não atrasar com o separador em segundo plano. Sair cancela a espera.
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      tick(elapsed);
      if (elapsed >= EXPRESS_SECONDS) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, [attempt]);

  useEffect(() => {
    if (expired) heading.current?.focus({ preventScroll: true });
  }, [expired, heading]);

  function resend() {
    setLeft(EXPRESS_SECONDS);
    setAttempt((a) => a + 1);
    heading.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <h1 ref={heading} tabIndex={-1} className={AUTH_TITLE}>
        {expired ? "O pedido expirou" : "Confirme no telemóvel"}
      </h1>
      <p className="mt-2.5 text-[16px] text-pretty text-neutral-500">
        {expired ? "Não recebemos a sua confirmação a tempo. Envie um novo pedido para tentar outra vez." : "Abra o Multicaixa Express e aceite o pedido de pagamento."}
      </p>
      {details}
      {expired ? (
        <Button type="button" size="lg" className="mt-8 h-14 w-full text-[16px]" onClick={resend}>
          Enviar novo pedido
        </Button>
      ) : (
        <Countdown left={left} />
      )}
      <Button type="button" variant="outline" size="lg" className={cn("h-14 w-full text-[16px]", expired ? "mt-2.5" : "mt-8")} onClick={onBack}>
        Mudar a forma de pagamento
      </Button>
    </>
  );
}

function Countdown({ left }: { left: number }) {
  const urgent = left <= 10;
  return (
    <div role="timer" aria-label={`${left} segundos para aceitar o pagamento`} className="relative mx-auto mt-8 size-32">
      <svg viewBox="0 0 120 120" className="block size-full -rotate-90" fill="none" strokeWidth={6} aria-hidden>
        <circle cx="60" cy="60" r="55" className="stroke-neutral-200" />
        <circle
          cx="60"
          cy="60"
          r="55"
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={100 - (left / EXPRESS_SECONDS) * 100}
          strokeLinecap="round"
          className={cn("transition-[stroke-dashoffset,stroke] duration-1000 ease-linear motion-reduce:transition-none", urgent ? "stroke-red-500" : "stroke-brand-600")}
        />
      </svg>
      <span className={cn("absolute inset-0 grid place-items-center text-[30px] font-semibold tracking-[-0.02em] tabular-nums", urgent ? "text-red-600" : "text-night")}>
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </span>
    </div>
  );
}
