import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full min-w-0 rounded-[10px] border border-neutral-300 bg-surface px-3.5 text-[15px] text-night transition-[color,box-shadow,border-color] outline-none placeholder:text-neutral-400",
        "focus-visible:border-brand-500 focus-visible:ring-4 focus-visible:ring-brand-500/15",
        "aria-invalid:border-red-500 aria-invalid:bg-red-50/40 aria-invalid:focus-visible:ring-red-500/10",
        "read-only:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
