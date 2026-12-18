import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] border border-transparent text-[14px] font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-4 focus-visible:ring-brand-500/20 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-brand-600 text-white hover:bg-brand-700 dark:hover:bg-brand-500",
        dark: "bg-night text-surface hover:bg-night/85",
        outline: "border-neutral-200 bg-surface text-night hover:border-neutral-400 aria-expanded:border-neutral-400",
        secondary: "bg-brand-50 text-brand-700 hover:bg-brand-100",
        ghost: "text-neutral-600 hover:bg-neutral-100 hover:text-night aria-expanded:bg-neutral-100",
        destructive: "bg-red-600 text-white hover:bg-red-700",
        link: "text-brand-600 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3.5",
        xs: "h-7 gap-1 rounded-[8px] px-2 text-[12px]",
        sm: "h-8 gap-1.5 rounded-[8px] px-3 text-[13px]",
        lg: "h-11 px-5 text-[15px]",
        icon: "size-9",
        "icon-xs": "size-7 rounded-[8px]",
        "icon-sm": "size-8 rounded-[8px]",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  keepIcons = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean; keepIcons?: boolean }) {
  const Comp = asChild ? Slot.Root : "button"
  // Botões de acção com texto não levam ícone (só o indicador de carregamento).
  const textOnly = !keepIcons && !String(size).startsWith("icon") && variant !== "ghost" && variant !== "link"
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), textOnly && "[&_svg:not(.animate-spin)]:hidden", className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
