"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"

/**
 * Notificações no canto superior direito, em superfície clara (ou escura no modo escuro).
 * Sem ícone: a barra de cor à esquerda indica o tipo (indigo informação, verde sucesso,
 * âmbar aviso, vermelho erro).
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      position="top-right"
      closeButton
      offset={20}
      gap={12}
      icons={{ close: <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} /> }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: cn(
            "group relative flex w-[var(--width)] items-center gap-3 rounded-[12px] bg-surface py-4 pr-11 pl-6 font-sans text-night",
            "shadow-[0_10px_30px_-10px_rgba(0,0,0,0.18),0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.08)]",
          ),
          icon: "hidden",
          // A barra de cor fica no bloco do texto: o ::before e o ::after do próprio toast
          // são usados pelo Sonner (área de hover e animação de saída) e esticavam a barra.
          content: cn(
            "relative min-w-0 flex-1",
            "before:absolute before:-top-1 before:-bottom-1 before:-left-3.5 before:w-1 before:rounded-full before:bg-brand-600",
            "group-data-[type=success]:before:bg-emerald-500 group-data-[type=error]:before:bg-red-500 group-data-[type=warning]:before:bg-amber-500",
          ),
          title: "text-[15px] font-semibold leading-snug",
          description: "mt-0.5 text-[14px] leading-snug text-neutral-500",
          actionButton:
            "ml-1 shrink-0 cursor-pointer rounded-[8px] bg-brand-50 px-2.5 py-1.5 text-[13px] font-medium text-brand-700 hover:bg-brand-100",
          cancelButton: "ml-1 shrink-0 cursor-pointer rounded-[8px] px-2.5 py-1.5 text-[13px] text-neutral-600 hover:bg-neutral-100",
          closeButton:
            "absolute top-1/2 right-3 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-[8px] text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-night",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
