import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-xl border border-input bg-surface-secondary/65 px-3.5 py-2.5 text-base text-foreground shadow-[inset_1px_2px_4px_rgba(30,35,45,0.04)] transition-all outline-none placeholder:text-[#9A9DA3] focus-visible:border-primary focus-visible:bg-surface focus-visible:ring-3 focus-visible:ring-ring/45 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
