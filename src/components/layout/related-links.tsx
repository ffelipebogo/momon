import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/** Atalhos para páginas irmãs (água, cardápio, lembretes). */
export function RelatedLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <nav aria-label="Atalhos" className="-mt-4 mb-8 flex flex-wrap gap-2 md:-mt-6">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="surface-control inline-flex h-10 items-center gap-1.5 rounded-full pr-3 pl-4 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/55"
        >
          {link.label}
          <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground" />
        </Link>
      ))}
    </nav>
  );
}
