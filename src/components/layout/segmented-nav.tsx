import Link from "next/link";
import { cn } from "cn";

export type SegmentedItem = {
  href: string;
  label: string;
  selected: boolean;
};

/** Filtro em links (período, lista). Um controle de vidro só, em vez de vários botões. */
export function SegmentedNav({
  label,
  items,
  className,
}: {
  label: string;
  items: SegmentedItem[];
  className?: string;
}) {
  return (
    <nav aria-label={label} className={cn("inline-flex max-w-full gap-1 overflow-x-auto rounded-xl border border-border bg-muted p-1", className)}>
      {items.map((item) => (
        <Link
          key={item.href + item.label}
          href={item.href}
          aria-current={item.selected ? "page" : undefined}
          className={cn(
            "inline-flex h-10 shrink-0 items-center rounded-lg px-4 text-sm outline-none transition-[background-color,color,box-shadow] duration-200 focus-visible:ring-3 focus-visible:ring-ring/55",
            item.selected
              ? "bg-card font-semibold text-foreground shadow-[0_1px_0_var(--border),0_4px_12px_-6px_oklch(0.3_0.03_60/35%)] dark:bg-foreground/12"
              : "text-muted-foreground hover:bg-card/60 hover:text-foreground dark:hover:bg-foreground/6",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
