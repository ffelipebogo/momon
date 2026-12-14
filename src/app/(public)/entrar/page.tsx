import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AuthFrame } from "@/components/auth/auth-frame";
import { LoginForm } from "@/components/auth/login-form";
import { safeNextPath } from "@/lib/auth/paths";

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false, follow: false },
};

async function LoginFields({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <LoginForm nextPath={safeNextPath(params.next)} />;
}

export default function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <AuthFrame
      title="Entrar"
      description="Seu diário continua aqui, só seu."
      footer={
        <>
          <Link href="/criar-conta" className="text-link">
            Criar conta
          </Link>
          <span aria-hidden="true"> · </span>
          <Link href="/recuperar-senha" className="text-link">
            Esqueci a senha
          </Link>
        </>
      }
    >
      <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
        <LoginFields searchParams={searchParams} />
      </Suspense>
    </AuthFrame>
  );
}
