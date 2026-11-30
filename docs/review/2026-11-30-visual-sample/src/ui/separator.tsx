// Vendored from shadcn/ui (registry item @shadcn/separator, style radix-nova, path registry/radix-nova/ui/separator.tsx),
// fetched with the shadcn CLI 4.23.1 on 30 Nov 2026. Licence: MIT, Copyright (c) 2023 shadcn
// (https://github.com/shadcn-ui/ui). Dependencies: cn.
// Changed: import paths only. The look comes from the sample's theme tokens and classes at the call site.
"use client"

import * as React from "react"
import { cn } from "cn"
import { Separator as SeparatorPrimitive } from "radix-ui"

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
