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
      className="flex w-full flex-1 flex-col items-center justify-center px-4 py-10 outline-none"
    >
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mx-auto mb-6 block w-fit rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/55"
        >
          <Wordmark className="text-2xl" />
        </Link>
        <div className="surface-float enter rounded-3xl p-6 sm:p-8">
          <h1 className="font-heading text-4xl leading-tight tracking-tight">{title}</h1>
          <p className="mt-2 text-base leading-relaxed text-muted-foreground">{description}</p>
          <div className="mt-7">{children}</div>
        </div>
        <div className="mt-5 text-center text-sm leading-relaxed text-muted-foreground">{footer}</div>
      </div>
    </main>
  );
}
