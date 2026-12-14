import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  const isTemporal =
    type === "date" || type === "datetime-local" || type === "time" || type === "month" || type === "week";

  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "field file:mr-3 file:inline-flex file:h-7 file:rounded-md file:border-0 file:bg-foreground/[0.06] file:px-2.5 file:text-sm file:font-medium file:text-foreground",
        isTemporal && "max-w-full min-w-0",
        className
      )}
      {...props}
    />
  )
}

export { Input }
