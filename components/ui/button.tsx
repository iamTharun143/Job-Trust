import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-[7px] text-sm font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-150 motion-safe:active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        secondary: "border border-border bg-card text-foreground hover:bg-muted",
        ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
        destructive: "bg-[#b42318] text-white hover:bg-[#941e15]",
        inverse: "bg-white text-[#20362b] hover:bg-[#e5eee7]",
      },
      size: { sm: "min-h-9 px-3 text-xs", default: "min-h-10 px-4", lg: "min-h-12 px-5 text-[15px]", icon: "size-10" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

export function Button({
  className, variant, size, asChild = false, ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot.Root : "button"
  return <Component data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}
