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
  "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm outline-none transition-[background-color,color,box-shadow] duration-200 focus-visible:ring-3 focus-visible:ring-ring/55";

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
          ? "btn-solid font-semibold"
          : "text-foreground/75 hover:bg-foreground/[0.06] hover:text-foreground",
      )}
    >
      <Icon aria-hidden="true" className="size-[18px]" />
      {item.label}
    </Link>
  );
}

function Sidebar({ pathname }: { pathname: string }) {
  const activeIndex = activeNavIndex(pathname);
  return (
    <aside className="sticky top-0 hidden h-dvh w-68 shrink-0 p-3 print:hidden md:block">
      <div className="glass-float flex h-full flex-col rounded-3xl px-3 py-5">
        <Link
          href="/inicio"
          className="mx-3 w-fit rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/55"
        >
          <Wordmark />
        </Link>
        <nav aria-label="Principal" className="mt-7 flex flex-col gap-1">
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
        <nav aria-labelledby="nav-diario" className="flex flex-col gap-1">
          {secondaryNavItems.map((item) => (
            <SideLink key={item.href} item={item} active={pathname === item.href} current={pathname === item.href} />
          ))}
        </nav>
        <p className="mx-1 mt-auto rounded-2xl border border-foreground/10 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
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
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 print:hidden md:hidden"
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <div className="glass-float pointer-events-auto relative mx-auto grid max-w-lg grid-cols-5 rounded-[1.75rem] p-1.5">
        {activeIndex >= 0 ? (
          <span
            aria-hidden="true"
            className="absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/5)] rounded-[1.35rem] bg-primary/14 ring-1 ring-inset ring-primary/25 transition-transform duration-500 ease-(--ease-glass) dark:bg-primary/18"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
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
                "relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-[1.35rem] text-[0.7rem] leading-none outline-none transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-ring/55",
                active ? "font-semibold text-primary" : "text-foreground/70 hover:text-foreground",
              )}
            >
              <Icon
                aria-hidden="true"
                className={cn("size-5 transition-transform duration-300 ease-(--ease-glass)", active && "motion-safe:-translate-y-px")}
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
          className="mx-auto w-full max-w-3xl flex-1 px-4 pt-8 pb-[calc(7rem+env(safe-area-inset-bottom))] outline-none md:px-8 md:pt-10 md:pb-14 xl:max-w-6xl 2xl:px-12"
        >
          {children}
        </main>
      </div>
      <BottomBar pathname={pathname} />
    </div>
  );
}
