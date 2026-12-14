import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/wizard";
import { SkipLink } from "@/components/layout/skip-link";
import { Wordmark } from "@/components/brand/wordmark";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Começar",
};

async function ComecarContent() {
  const { supabase, userId } = await requireUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, onboarding_completed")
    .eq("id", userId)
    .maybeSingle();

  if (profile?.onboarding_completed) redirect("/inicio");

  return (
    <>
      <SkipLink />
      <main id="conteudo" tabIndex={-1} className="flex w-full flex-1 flex-col items-center justify-center px-4 py-10 outline-none">
        <div className="w-full max-w-lg">
          <Wordmark className="mx-auto mb-6 block w-fit text-2xl" />
          <div className="surface-float enter rounded-3xl p-6 sm:p-8">
            <OnboardingWizard defaultName={profile?.full_name ?? ""} />
          </div>
        </div>
      </main>
    </>
  );
}

export default function ComecarPage() {
  return (
    <Suspense fallback={<p className="px-5 py-10 text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <ComecarContent />
    </Suspense>
  );
}
