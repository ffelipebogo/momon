import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5">
        <Link
          href="/"
          className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/55"
        >
          <Wordmark />
        </Link>
        <nav aria-label="Conta" className="flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/criar-conta">Criar conta</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/entrar">Entrar</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
