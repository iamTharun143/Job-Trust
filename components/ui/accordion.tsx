"use client"

import type { ComponentProps } from "react"
import { Accordion as Primitive } from "radix-ui"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

export const Accordion = Primitive.Root
export const AccordionItem = Primitive.Item

export function AccordionTrigger({ children, className, ...props }: ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Header>
      <Primitive.Trigger className={cn("group flex w-full items-center justify-between gap-4 py-5 text-left font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary", className)} {...props}>
        {children}
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
      </Primitive.Trigger>
    </Primitive.Header>
  )
}

export function AccordionContent({ children, className, ...props }: ComponentProps<typeof Primitive.Content>) {
  return <Primitive.Content {...props}><div className={cn("pb-5 leading-7 text-muted-foreground", className)}>{children}</div></Primitive.Content>
}
