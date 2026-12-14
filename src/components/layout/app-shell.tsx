"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { cn } from "cn";
import { Wordmark } from "@/components/brand/wordmark";
import { AppNav } from "@/components/layout/app-nav";
import { SkipLink } from "@/components/layout/skip-link";
import { bottomNavActiveIndex, bottomNavItems } from "@/components/layout/nav-items";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 overflow-y-auto border-r border-border print:hidden md:block">
      <div className="flex min-h-full flex-col px-4 py-7">
        <Link
          href="/inicio"
          className="mx-3 w-fit rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/55"
        >
          <Wordmark />
        </Link>
        <AppNav pathname={pathname} className="mt-7" />
        <p className="mt-auto rounded-xl border border-border px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
          Registro, não prescrição. O Momon guarda só o que você anota.
        </p>
      </div>
    </aside>
  );
}

function MoreMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);

  // Fecha o menu quando a rota muda (inclusive pelo botão voltar), sem efeito.
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Abrir menu com todas as páginas"
          className={cn(
            "relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-lg text-[0.7rem] leading-none outline-none transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-ring/55",
            open ? "font-semibold text-primary" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Menu aria-hidden="true" className="size-[22px]" strokeWidth={open ? 2.2 : 1.8} />
          Mais
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(100%,20rem)] gap-0 p-0">
        <SheetHeader className="border-b border-border px-5 py-6">
          <SheetTitle>
            <Wordmark />
          </SheetTitle>
          <SheetDescription>Todas as páginas do diário.</SheetDescription>
        </SheetHeader>
        <div className="overflow-y-auto px-4 py-6">
          <AppNav pathname={pathname} onNavigate={() => setOpen(false)} />
          <p className="mt-10 rounded-xl border border-border px-3.5 py-3.5 text-xs leading-relaxed text-muted-foreground">
            Registro, não prescrição. O Momon guarda só o que você anota.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function BottomBar({ pathname }: { pathname: string }) {
  const activeIndex = bottomNavActiveIndex(pathname);
  return (
    <nav
      aria-label="Atalhos"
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
        {bottomNavItems.map((item, index) => {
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
              <Icon aria-hidden="true" className="size-[22px]" strokeWidth={active ? 2.2 : 1.8} />
              {item.short}
            </Link>
          );
        })}
        <MoreMenu pathname={pathname} />
      </div>
    </nav>
  );
}

function MobileTopBar() {
  return (
    <header className="sticky top-0 z-20 flex items-center border-b border-border bg-background/95 px-4 py-3 print:hidden md:hidden">
      <Link href="/inicio" className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/55">
        <Wordmark />
      </Link>
    </header>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-full flex-1">
      <SkipLink />
      <Sidebar pathname={pathname} />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />
        <main
          id="conteudo"
          tabIndex={-1}
          className="mx-auto w-full max-w-3xl flex-1 px-5 pt-8 pb-[calc(6.5rem+env(safe-area-inset-bottom))] outline-none md:px-10 md:pt-12 md:pb-16 xl:max-w-6xl xl:px-14"
        >
          {children}
        </main>
      </div>
      <BottomBar pathname={pathname} />
    </div>
  );
}
