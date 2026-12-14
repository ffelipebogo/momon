import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

async function AuthGate({ children }: { children: React.ReactNode }) {
  await requireUser();
  return children;
}

export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={<p className="px-5 py-10 text-sm text-muted-foreground" role="status">Carregando…</p>}
    >
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
