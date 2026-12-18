"use client";

import {
  Alert02Icon,
  AlertSquareIcon,
  CancelSquareIcon,
  CheckmarkSquare02Icon,
  HourglassIcon,
  TickDouble02Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { StatusPill, type Tone } from "@/components/kit";
import type { ValidationStatus } from "@/lib/rules/validation";
import { cn } from "@/lib/utils";
import { CONFIDENCE_LOW, REVIEW_LABEL, VALIDATION_LABEL } from "./derive";
import type { ReviewState } from "./types";

export const VALIDATION_STYLE: Record<ValidationStatus, { tone: Tone; icon: typeof Alert02Icon }> = {
  conforme: { tone: "green", icon: CheckmarkSquare02Icon },
  requer_revisao: { tone: "amber", icon: AlertSquareIcon },
  nao_conforme: { tone: "red", icon: CancelSquareIcon },
};

export const REVIEW_STYLE: Record<ReviewState, { tone: Tone; icon: typeof Alert02Icon }> = {
  pendente: { tone: "gray", icon: HourglassIcon },
  revisto: { tone: "blue", icon: ViewIcon },
  aprovado: { tone: "green", icon: TickDouble02Icon },
};

/** `bare`: sem ícone (nas tabelas). */
export function ValidationPill({ status, bare }: { status: ValidationStatus; bare?: boolean }) {
  const s = VALIDATION_STYLE[status];
  return (
    <StatusPill tone={s.tone} icon={bare ? undefined : s.icon}>
      {VALIDATION_LABEL[status]}
    </StatusPill>
  );
}

export function ReviewPill({ state, bare }: { state: ReviewState; bare?: boolean }) {
  const s = REVIEW_STYLE[state];
  return (
    <StatusPill tone={s.tone} icon={bare ? undefined : s.icon}>
      {REVIEW_LABEL[state]}
    </StatusPill>
  );
}

/** Confiança da leitura: verde ≥ 85%, âmbar abaixo, vermelho em falta. */
export function ConfidenceChip({ confidence, missing, manual }: { confidence: number; missing: boolean; manual?: boolean }) {
  if (manual)
    return <span className="rounded-[6px] bg-brand-50 px-1.5 py-0.5 text-[12px] font-medium text-brand-700">Corrigido</span>;
  if (missing) return <span className="rounded-[6px] bg-red-50 px-1.5 py-0.5 text-[12px] font-medium text-red-600">Em falta</span>;
  const low = confidence < CONFIDENCE_LOW;
  return (
    <span
      title="Confiança da leitura"
      className={cn(
        "inline-flex items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-[12px] font-medium tabular-nums",
        low ? "bg-amber-50 text-amber-700" : "bg-neutral-100 text-neutral-600",
      )}
    >
      {low && <HugeiconsIcon icon={Alert02Icon} size={12} strokeWidth={2} />}
      {Math.round(confidence * 100)}%
    </span>
  );
}

/** Data e hora ISO → "05/12/2026 às 10:42". */
export function formatDateTime(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]} às ${m[4]}:${m[5]}` : iso;
}
