import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-[10px] border border-neutral-300 bg-surface px-3.5 py-2.5 text-[15px] text-night transition-[color,box-shadow,border-color] outline-none placeholder:text-neutral-400",
        "focus-visible:border-brand-500 focus-visible:ring-4 focus-visible:ring-brand-500/15",
        "aria-invalid:border-red-500 aria-invalid:bg-red-50/40 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
