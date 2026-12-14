import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 px-3 pt-3">
      <div className="glass-float mx-auto flex w-full max-w-5xl items-center justify-between rounded-2xl py-2 pr-2 pl-5">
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
