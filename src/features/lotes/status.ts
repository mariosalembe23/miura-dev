import {
  CheckListIcon,
  Clock01Icon,
  Loading03Icon,
  MultiplicationSignCircleIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import type { Tone } from "@/components/kit";
import { BATCH_STATUS_LABEL, type Batch, type BatchKind, type BatchStatus } from "./types";

export const STATUS_STYLE: Record<BatchStatus, { tone: Tone; icon: typeof Tick02Icon; spin?: boolean }> = {
  em_fila: { tone: "gray", icon: Clock01Icon },
  a_processar: { tone: "blue", icon: Loading03Icon, spin: true },
  em_revisao: { tone: "amber", icon: CheckListIcon },
  concluido: { tone: "green", icon: Tick02Icon },
  erro: { tone: "red", icon: MultiplicationSignCircleIcon },
};

export const KIND_COLOR: Record<BatchKind, string> = {
  compras: "#4f46e5",
  vendas: "#16a34a",
  misto: "#0e0e10",
  por_identificar: "#a3a3a3",
};

export function statusText(b: Batch) {
  const label = BATCH_STATUS_LABEL[b.status];
  return b.status === "a_processar" && b.progress !== undefined ? `${label} · ${b.progress}%` : label;
}
