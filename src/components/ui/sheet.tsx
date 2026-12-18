"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Dialog as SheetPrimitive } from "radix-ui"

import { Button } from "@/components/ui/button"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

/**
 * Por defeito as folhas abrem de baixo, a toda a largura, e deslocam-se como um todo.
 * Só `side="right"` abre de lado (notificações e as que forem indicadas); "left" e "top" também abrem de baixo.
 */
function SheetContent({
  className,
  children,
  side = "bottom",
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}) {
  const right = side === "right"
  const close = showCloseButton && (
    <SheetPrimitive.Close data-slot="sheet-close" asChild>
      <Button
        variant="ghost"
        className={right ? "absolute top-3 right-3" : "sticky top-1 z-20 mr-4 -mb-8 shrink-0 self-end bg-surface/90 backdrop-blur-sm"}
        size="icon-sm"
      >
        <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
        <span className="sr-only">Fechar</span>
      </Button>
    </SheetPrimitive.Close>
  )
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={right ? "right" : "bottom"}
        className={cn(
          "fixed z-50 flex flex-col gap-4 bg-surface text-sm text-night shadow-2xl shadow-black/20 transition duration-200 ease-out data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
          right
            ? "inset-y-0 right-0 h-full w-full border-l border-neutral-200 sm:max-w-[460px] data-open:slide-in-from-right-10 data-closed:slide-out-to-right-10"
            : "inset-x-0 bottom-0 max-h-[88dvh] w-full overflow-y-auto overscroll-contain border-t border-neutral-200 pt-2 pb-[env(safe-area-inset-bottom)] data-open:slide-in-from-bottom-10 data-closed:slide-out-to-bottom-10",
          className
        )}
        {...props}
      >
        {right ? (
          <>
            {children}
            {close}
          </>
        ) : (
          <>
            {close}
            {/* A folha desloca-se toda; o conteúdo ocupa pelo menos 80% da largura, centrado */}
            <div className="mx-auto flex w-full shrink-0 flex-col gap-[inherit] sm:w-4/5">{children}</div>
          </>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col items-center gap-0.5 p-4 text-center", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "font-heading text-base font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
