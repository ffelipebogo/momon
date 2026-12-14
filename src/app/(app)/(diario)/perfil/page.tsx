import type { Metadata } from "next";
import { Suspense } from "react";
import { RelatedLinks } from "@/components/layout/related-links";
import { PageHeader } from "@/components/page-header";
import { PasswordForm, ProfileForm, type ProfileDefaults } from "@/components/profile/profile-forms";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/actions";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Perfil",
};

function decimalInput(value: number | string | null | undefined) {
  if (value == null || value === "") return "";
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return "";
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2, useGrouping: false }).format(number);
}

async function PerfilContent() {
  const { supabase, userId } = await requireUser();
  const columns =
    "full_name, birth_date, height_cm, initial_weight_kg, goal_weight_kg, goal_pace, activity_level, hydration_goal_ml";
  const loaded = await supabase.from("profiles").select(columns).eq("id", userId).maybeSingle();
  const missingPace = loaded.error?.code === "42703";
  const fallback = missingPace
    ? await supabase
        .from("profiles")
        .select(
          "full_name, birth_date, height_cm, initial_weight_kg, goal_weight_kg, activity_level, hydration_goal_ml",
        )
        .eq("id", userId)
        .maybeSingle()
    : null;
  const profile = missingPace ? fallback?.data : loaded.data;
  const error = missingPace ? fallback?.error : loaded.error;

  if (error) {
    return (
      <>
        <PageHeader title="Perfil" description="Nome, objetivos e preferências desta conta." />
        <p role="alert" className="text-sm text-destructive">
          Não foi possível carregar o perfil.
        </p>
      </>
    );
  }

  const defaults: ProfileDefaults = {
    full_name: profile?.full_name ?? "",
    birth_date: profile?.birth_date ?? "",
    height_cm: decimalInput(profile?.height_cm),
    initial_weight_kg: decimalInput(profile?.initial_weight_kg),
    goal_weight_kg: decimalInput(profile?.goal_weight_kg),
    goal_pace: missingPace ? "" : (loaded.data?.goal_pace ?? ""),
    activity_level: profile?.activity_level ?? "",
    hydration_goal_ml: profile?.hydration_goal_ml != null ? String(profile.hydration_goal_ml) : "2000",
  };

  return (
    <>
      <PageHeader
        title="Perfil"
        description="Nome, objetivos e preferências desta conta. Tudo aqui é o que você anotou."
      />
      <RelatedLinks
        links={[
          { href: "/lembretes", label: "Lembretes" },
          { href: "/peso", label: "Peso" },
          { href: "/hidratacao", label: "Água" },
        ]}
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] xl:items-start xl:gap-10">
        <div className="min-w-0">
          <ProfileForm defaults={defaults} />
        </div>

        <div className="grid min-w-0 gap-7">
          <section className="panel stack-fields">
            <div>
              <h2 className="section-title">Senha</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Troca a senha desta conta. Não altera os dados do diário.
              </p>
            </div>
            <PasswordForm />
          </section>

          <section className="panel stack-fields">
            <h2 className="section-title">Conta</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Sai desta sessão neste aparelho. Os registros continuam guardados.
            </p>
            <form action={logout}>
              <Button type="submit" variant="outline" className="w-full sm:w-auto">
                Sair
              </Button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}

export default function PerfilPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <PerfilContent />
    </Suspense>
  );
}
