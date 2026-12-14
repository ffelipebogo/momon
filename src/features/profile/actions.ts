"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/session";
import {
  fieldErrors,
  initialFormState,
  onboardingSchema,
  profileSchema,
  readForm,
  resetSchema,
  type FormState,
} from "@/lib/validations/forms";

/** PostgREST schema miss (PGRST204) or Postgres undefined_column (42703). */
function missingColumn(error: { code?: string } | null) {
  return error?.code === "PGRST204" || error?.code === "42703";
}

export async function saveOnboarding(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = onboardingSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase, userId } = await requireUser();
  const values = parsed.data;

  if (values.current_weight_kg != null) {
    const { count } = await supabase
      .from("weight_records")
      .select("id", { count: "exact", head: true });
    if (!count) {
      const { error } = await supabase
        .from("weight_records")
        .insert({ weight_kg: values.current_weight_kg });
      if (error) {
        return { ...initialFormState, error: "Não foi possível guardar o peso atual." };
      }
    }
  }

  if (values.medication_name) {
    const { count } = await supabase
      .from("medications")
      .select("id", { count: "exact", head: true });
    if (!count) {
      const { error } = await supabase.from("medications").insert({
        name: values.medication_name,
        start_date: values.treatment_start_date,
        dosage_description: values.dosage_description,
        frequency: values.frequency,
      });
      if (error) {
        return { ...initialFormState, error: "Não foi possível guardar o medicamento." };
      }
    }
  }

  const profile = {
    ...(values.full_name ? { full_name: values.full_name } : {}),
    birth_date: values.birth_date,
    height_cm: values.height_cm,
    initial_weight_kg: values.initial_weight_kg,
    goal_weight_kg: values.goal_weight_kg,
    activity_level: values.activity_level,
    onboarding_completed: true,
  };
  const withPace = { ...profile, goal_pace: values.goal_pace };
  let includePace = true;
  let { data: updated, error } = await supabase
    .from("profiles")
    .update(withPace)
    .eq("id", userId)
    .select("id");
  if (missingColumn(error)) {
    includePace = false;
    ({ data: updated, error } = await supabase.from("profiles").update(profile).eq("id", userId).select("id"));
  }

  if (!error && updated?.length === 0) {
    const { error: insertError } = await supabase
      .from("profiles")
      .insert({ id: userId, full_name: values.full_name, ...(includePace ? withPace : profile) });
    if (insertError) {
      return { ...initialFormState, error: "Não foi possível salvar o perfil." };
    }
  } else if (error) {
    return { ...initialFormState, error: "Não foi possível salvar o perfil." };
  }

  redirect("/inicio");
}

export async function skipOnboarding() {
  const { supabase, userId } = await requireUser();
  await supabase.from("profiles").update({ onboarding_completed: true }).eq("id", userId);
  redirect("/inicio");
}

export async function updateProfile(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = profileSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase, userId } = await requireUser();
  const values = parsed.data;
  const profile = {
    full_name: values.full_name,
    birth_date: values.birth_date,
    height_cm: values.height_cm,
    initial_weight_kg: values.initial_weight_kg,
    goal_weight_kg: values.goal_weight_kg,
    activity_level: values.activity_level,
    hydration_goal_ml: values.hydration_goal_ml,
  };
  const { error } = await supabase
    .from("profiles")
    .update({ ...profile, goal_pace: values.goal_pace })
    .eq("id", userId);

  if (missingColumn(error)) {
    const { error: retry } = await supabase.from("profiles").update(profile).eq("id", userId);
    if (retry) return { ...initialFormState, error: "Não foi possível salvar o perfil." };
    return {
      ...initialFormState,
      message: "Perfil salvo. O ritmo da meta entra depois da migration nova.",
    };
  }

  if (error) {
    return { ...initialFormState, error: "Não foi possível salvar o perfil." };
  }

  return { ...initialFormState, message: "Perfil salvo." };
}

export async function changePassword(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase } = await requireUser();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { ...initialFormState, error: "A senha não foi aceita. Use pelo menos 8 caracteres." };
  }

  return { ...initialFormState, message: "Senha alterada." };
}
