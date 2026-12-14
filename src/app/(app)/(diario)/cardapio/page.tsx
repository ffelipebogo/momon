import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfirmDelete } from "@/components/confirm-delete";
import { EatMealForm, MenuMealForm, NutritionGoalForm } from "@/components/menu/menu-forms";
import { RelatedLinks } from "@/components/layout/related-links";
import { Workspace } from "@/components/layout/workspace";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { deleteMenuMeal } from "@/features/menu/actions";
import { suggestMenu } from "@/lib/menu-suggest";
import { requireUser } from "@/lib/supabase/session";

export const metadata: Metadata = { title: "Cardápio" };

function decimalInput(value: number | string | null | undefined) {
  if (value == null || value === "") return "";
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return "";
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1, useGrouping: false }).format(number);
}

async function CardapioContent() {
  const { supabase, userId } = await requireUser();
  const profileResult = await supabase.from("profiles").select("calorie_goal, protein_goal_g").eq("id", userId).maybeSingle();
  const mealsResult = await supabase.from("menu_meals").select("id, name, calories, protein_g").order("name");
  const missingCodes = ["PGRST204", "42703", "42P01", "PGRST205"];
  const missing =
    missingCodes.includes(profileResult.error?.code ?? "") ||
    missingCodes.includes(mealsResult.error?.code ?? "");
  const meals = (mealsResult.data ?? []).map((meal) => ({
    id: meal.id,
    name: meal.name,
    calories: Number(meal.calories),
    proteinG: Number(meal.protein_g),
  }));
  const calorieGoal = profileResult.data?.calorie_goal == null ? null : Number(profileResult.data.calorie_goal);
  const proteinGoal = profileResult.data?.protein_goal_g == null ? null : Number(profileResult.data.protein_goal_g);
  const suggestion = calorieGoal != null && proteinGoal != null ? suggestMenu(meals, calorieGoal, proteinGoal) : null;

  return (
    <>
      <PageHeader eyebrow="Diário" title="Cardápio" description="Refeições com as calorias e a proteína que você cadastrou." />
      <RelatedLinks links={[{ href: "/alimentacao", label: "Alimentação" }]} />
      {missing ? (
        <p role="alert" className="mb-8 text-sm text-destructive">
          Falta aplicar a migration no Supabase: rode o arquivo{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">supabase/apply_pending_extensions.sql</code>{" "}
          no SQL Editor do projeto. Sem isso, cardápio, medidas e fotos não gravam.
        </p>
      ) : null}
      <Workspace
        compose={
          <>
            <section className="panel grid min-w-0 gap-4">
              <h2 className="section-title">Metas do dia</h2>
              <NutritionGoalForm calorieGoal={calorieGoal == null ? "" : String(calorieGoal)} proteinGoal={decimalInput(proteinGoal)} />
            </section>
            <section className="panel grid min-w-0 gap-4">
              <h2 className="section-title">Nova refeição</h2>
              <MenuMealForm />
            </section>
          </>
        }
      >
        <section className="panel min-w-0">
          <h2 className="section-title">Sugestão do dia</h2>
          <p className="mt-2 text-sm text-muted-foreground">A combinação só usa refeições cadastradas e não passa da meta de calorias. Não inventa alimento.</p>
          {suggestion == null ? (
            <p className="mt-4 text-sm text-muted-foreground">Informe as duas metas para ver uma combinação.</p>
          ) : suggestion.meals.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Nenhuma refeição cadastrada cabe na meta.</p>
          ) : (
            <div className="mt-4">
              <ul className="grid gap-2 text-sm">
                {suggestion.meals.map((meal) => (
                  <li key={meal.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-muted/70 px-3.5 py-2.5">
                    <span className="font-medium">{meal.name}</span>
                    <span className="text-muted-foreground">{decimalInput(meal.calories)} kcal · {decimalInput(meal.proteinG)} g de proteína</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-muted-foreground">
                Soma: {decimalInput(suggestion.calories)} kcal e {decimalInput(suggestion.protein)} g de proteína.
                {suggestion.reachesProtein ? " A proteína cadastrada chega na meta." : " A proteína cadastrada fica abaixo da meta."}
              </p>
            </div>
          )}
        </section>
        <section className="min-w-0">
          <h2 className="section-title mb-4">Refeições cadastradas</h2>
          {meals.length === 0 ? (
            <EmptyState title="Nenhuma refeição cadastrada" description="As refeições que você cadastrar aparecem aqui, com as calorias e a proteína da ficha." />
          ) : (
            <ul className="record-list">
              {meals.map((meal) => (
                <li key={meal.id} className="py-5">
                  <p className="font-medium">{meal.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{decimalInput(meal.calories)} kcal · {decimalInput(meal.proteinG)} g de proteína</p>
                  <EatMealForm mealId={meal.id} />
                  <div className="mt-3">
                    <ConfirmDelete action={deleteMenuMeal} id={meal.id} question="Apagar esta refeição do cardápio?" />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-sm text-muted-foreground">O que você marca como comido entra no histórico da alimentação, com os números desta ficha.</p>
        </section>
      </Workspace>
    </>
  );
}

export default function CardapioPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground" role="status">Carregando…</p>}>
      <CardapioContent />
    </Suspense>
  );
}
