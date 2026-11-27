import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-[12px_14px_11px_15px] text-sm font-bold whitespace-nowrap transition-all outline-none active:translate-y-px focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-[0_3px_0_var(--leaf-deep)] hover:bg-primary/90 dark:shadow-[0_3px_0_#3d6b37]",
        ptit: "bg-ptit text-white shadow-[0_3px_0_var(--ptit-deep)] hover:bg-ptit/90 dark:text-[#2a0a10] dark:shadow-[0_3px_0_#8c1f2e]",
        destructive:
          "bg-destructive text-white shadow-[0_3px_0_var(--ptit-deep)] hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:text-[#2a0a10] dark:shadow-[0_3px_0_#8c1f2e] dark:focus-visible:ring-destructive/40",
        outline:
          "border-[1.5px] border-ink bg-sheet text-ink shadow-[2px_3px_0_var(--ink)] hover:bg-paper-2",
        secondary:
          "border-[1.5px] border-rule bg-paper-2 text-ink-2 hover:bg-secondary/70",
        ghost:
          "font-semibold hover:bg-paper-2 hover:text-ink",
        link: "text-leaf-deep underline underline-offset-4",
      },
      size: {
        default: "h-10 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-[9px] px-3 has-[>svg]:px-2.5",
        lg: "h-12 px-6 text-base has-[>svg]:px-4",
        icon: "size-10 rounded-full",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
