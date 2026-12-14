import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { requireUser } from "@/lib/supabase/session";

async function DiaryGate({ children }: { children: React.ReactNode }) {
  const { supabase, userId } = await requireUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarding_completed")
    .eq("id", userId)
    .maybeSingle();

  if (!profile?.onboarding_completed) redirect("/comecar");

  return <AppShell>{children}</AppShell>;
}

export default function DiaryLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="px-5 py-10 text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <DiaryGate>{children}</DiaryGate>
    </Suspense>
  );
}
