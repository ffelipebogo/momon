import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";

export function AuthFrame({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main
      id="conteudo"
      tabIndex={-1}
      className="flex w-full flex-1 flex-col items-center justify-center px-5 py-12 outline-none sm:py-14"
    >
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mx-auto mb-8 block w-fit rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/55"
        >
          <Wordmark className="text-2xl" />
        </Link>
        <div className="surface-float enter rounded-3xl p-7 sm:p-9">
          <h1 className="font-heading text-4xl leading-tight tracking-tight">{title}</h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
        </div>
        <div className="mt-6 text-center text-sm leading-relaxed text-muted-foreground">{footer}</div>
      </div>
    </main>
  );
}
