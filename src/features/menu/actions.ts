"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/session";
import { fieldErrors, initialFormState, readForm, type FormState } from "@/lib/validations/forms";
import { logMenuMealSchema, menuMealSchema, nutritionGoalSchema } from "@/lib/validations/progress";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function missingColumn(error: { code?: string } | null) {
  return (
    error?.code === "PGRST204" ||
    error?.code === "42703" ||
    error?.code === "42P01" ||
    error?.code === "PGRST205"
  );
}

export async function saveNutritionGoals(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = nutritionGoalSchema.safeParse(readForm(formData));
  if (!parsed.success) return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update({ calorie_goal: parsed.data.calorie_goal, protein_goal_g: parsed.data.protein_goal_g })
    .eq("id", userId);
  if (missingColumn(error)) return { ...initialFormState, error: "As metas do cardápio entram depois da migration nova." };
  if (error) return { ...initialFormState, error: "Não foi possível salvar as metas." };
  revalidatePath("/cardapio");
  return { ...initialFormState, message: "Metas salvas." };
}

export async function saveMenuMeal(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = menuMealSchema.safeParse(readForm(formData));
  if (!parsed.success) return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  const { supabase } = await requireUser();
  const { error } = await supabase.from("menu_meals").insert({
    name: parsed.data.name,
    calories: parsed.data.calories,
    protein_g: parsed.data.protein_g,
  });
  if (missingColumn(error)) return { ...initialFormState, error: "O cardápio entra depois da migration nova." };
  if (error) return { ...initialFormState, error: "Não foi possível guardar a refeição." };
  revalidatePath("/cardapio");
  redirect("/cardapio");
}

export async function deleteMenuMeal(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!uuid.test(id)) redirect("/cardapio");
  const { supabase } = await requireUser();
  await supabase.from("menu_meals").delete().eq("id", id);
  revalidatePath("/cardapio");
  redirect("/cardapio");
}

export async function logMenuMeal(formData: FormData) {
  const parsed = logMenuMealSchema.safeParse(readForm(formData));
  if (!parsed.success) redirect("/cardapio");
  const { supabase } = await requireUser();
  const { data: meal } = await supabase
    .from("menu_meals")
    .select("id, name, calories, protein_g")
    .eq("id", parsed.data.menu_meal_id)
    .maybeSingle();
  if (!meal) redirect("/cardapio");
  const { error } = await supabase.from("food_records").insert({
    meal_type: parsed.data.meal_type,
    description: meal.name,
    calories: meal.calories,
    protein_g: meal.protein_g,
    menu_meal_id: meal.id,
    nutrition_estimate: false,
  });
  if (error?.code === "42703") {
    await supabase.from("food_records").insert({
      meal_type: parsed.data.meal_type,
      description: meal.name,
      calories: meal.calories,
      protein_g: meal.protein_g,
    });
  }
  revalidatePath("/cardapio");
  revalidatePath("/alimentacao");
  revalidatePath("/inicio");
  redirect("/alimentacao");
}
