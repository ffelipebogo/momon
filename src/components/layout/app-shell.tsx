"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { Wordmark } from "@/components/brand/wordmark";
import { SkipLink } from "@/components/layout/skip-link";
import {
  activeNavIndex,
  navItems,
  secondaryNavItems,
  type NavItem,
  type SecondaryNavItem,
} from "@/components/layout/nav-items";

const sideLinkBase =
  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-3 focus-visible:ring-ring/55";

function SideLink({
  item,
  active,
  current,
}: {
  item: NavItem | SecondaryNavItem;
  active: boolean;
  current: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={current ? "page" : undefined}
      className={cn(
        sideLinkBase,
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

function Sidebar({ pathname }: { pathname: string }) {
  const activeIndex = activeNavIndex(pathname);
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-border print:hidden md:block">
      <div className="flex h-full flex-col px-4 py-7">
        <Link
          href="/inicio"
          className="mx-3 w-fit rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/55"
        >
          <Wordmark />
        </Link>
        <nav aria-label="Principal" className="mt-7 flex flex-col gap-0.5">
          {navItems.map((item, index) => (
            <SideLink
              key={item.href}
              item={item}
              active={index === activeIndex && !secondaryNavItems.some((s) => s.href === pathname)}
              current={pathname === item.href}
            />
          ))}
        </nav>
        <p className="eyebrow mx-3 mt-7 mb-2" id="nav-diario">
          Diário
        </p>
        <nav aria-labelledby="nav-diario" className="flex flex-col gap-0.5">
          {secondaryNavItems.map((item) => (
            <SideLink key={item.href} item={item} active={pathname === item.href} current={pathname === item.href} />
          ))}
        </nav>
        <p className="mt-auto rounded-xl border border-border px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
          Registro, não prescrição. O Momon guarda só o que você anota.
        </p>
      </div>
    </aside>
  );
}

function BottomBar({ pathname }: { pathname: string }) {
  const activeIndex = activeNavIndex(pathname);
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-2 pt-1.5 print:hidden md:hidden"
      style={{ paddingBottom: "calc(0.375rem + env(safe-area-inset-bottom))" }}
    >
      <div className="relative mx-auto grid max-w-lg grid-cols-5">
        {activeIndex >= 0 ? (
          <span
            aria-hidden="true"
            className="absolute -top-1.5 left-0 flex w-1/5 justify-center transition-transform duration-300 ease-(--ease-soft)"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          >
            <span className="h-0.5 w-8 rounded-full bg-primary" />
          </span>
        ) : null}
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const active = index === activeIndex;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              aria-label={item.label}
              className={cn(
                "relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-lg text-[0.7rem] leading-none outline-none transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-ring/55",
                active ? "font-semibold text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon
                aria-hidden="true"
                className="size-[22px]"
                strokeWidth={active ? 2.2 : 1.8}
              />
              {item.short}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-full flex-1">
      <SkipLink />
      <Sidebar pathname={pathname} />
      <div className="flex min-w-0 flex-1 flex-col">
        <main
          id="conteudo"
          tabIndex={-1}
          className="mx-auto w-full max-w-3xl flex-1 px-5 pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] outline-none md:px-10 md:pt-10 md:pb-14 xl:max-w-6xl xl:px-12"
        >
          {children}
        </main>
      </div>
      <BottomBar pathname={pathname} />
    </div>
  );
}
