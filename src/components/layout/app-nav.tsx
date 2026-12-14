"use client";

import Link from "next/link";
import { cn } from "cn";
import { flatNavItems, isNavActive, navGroups, type NavLink } from "@/components/layout/nav-items";

const linkBase =
  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-3 focus-visible:ring-ring/55";

export function NavLinkItem({
  item,
  pathname,
  onNavigate,
}: {
  item: NavLink;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = isNavActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={cn(
        linkBase,
        active
          ? "bg-card font-semibold text-foreground shadow-[0_1px_0_var(--border),0_6px_16px_-10px_oklch(0.3_0.03_60/40%)]"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon aria-hidden="true" className={cn("size-[18px]", active && "text-primary")} />
      {item.label}
    </Link>
  );
}

export function AppNav({
  pathname,
  onNavigate,
  className,
}: {
  pathname: string;
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-7", className)}>
      {navGroups.map((group) => (
        <div key={group.id}>
          {group.label ? (
            <p className="eyebrow mx-3 mb-2.5" id={`nav-${group.id}`}>
              {group.label}
            </p>
          ) : null}
          <nav
            aria-label={group.label ?? "Principal"}
            aria-labelledby={group.label ? `nav-${group.id}` : undefined}
            className="flex flex-col gap-0.5"
          >
            {group.items.map((item) => (
              <NavLinkItem key={item.href} item={item} pathname={pathname} onNavigate={onNavigate} />
            ))}
          </nav>
        </div>
      ))}
    </div>
  );
}

export function navLabelForPath(pathname: string) {
  return flatNavItems().find((item) => item.href === pathname)?.label ?? null;
}
