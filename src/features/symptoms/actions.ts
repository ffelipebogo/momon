"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ACCOUNT_TIMEZONE, dateTimeLocalToIso } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";
import {
  fieldErrors,
  initialFormState,
  readForm,
  symptomNameSchema,
  symptomRecordSchema,
  type FormState,
} from "@/lib/validations/forms";

function blankToNull(value: string) {
  return value === "" ? null : value;
}

export async function saveSymptomName(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = symptomNameSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase, userId } = await requireUser();
  const { data: visible } = await supabase.from("symptoms").select("name");
  const taken = visible?.some((item) => item.name.trim().toLowerCase() === parsed.data.name.toLowerCase());
  if (taken) {
    return { ...initialFormState, fieldErrors: { name: "Esse sintoma já está na lista." } };
  }

  const { error } = await supabase.from("symptoms").insert({ name: parsed.data.name, user_id: userId });
  if (error) {
    return { ...initialFormState, error: "Não foi possível salvar o sintoma." };
  }

  revalidatePath("/sintomas");
  redirect("/sintomas");
}

export async function deleteSymptom(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/sintomas");
  }

  const { supabase } = await requireUser();
  await supabase.from("symptoms").delete().eq("id", id);
  revalidatePath("/sintomas");
  revalidatePath("/inicio");
  redirect("/sintomas");
}

export async function saveSymptomRecord(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = symptomRecordSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase } = await requireUser();
  const recordedAt = dateTimeLocalToIso(parsed.data.recorded_at, ACCOUNT_TIMEZONE);
  if (!recordedAt) {
    return { ...initialFormState, fieldErrors: { recorded_at: "Informe data e hora." } };
  }

  const row = {
    symptom_id: parsed.data.symptom_id,
    intensity: parsed.data.intensity,
    notes: blankToNull(parsed.data.notes),
    recorded_at: recordedAt,
  };

  if (parsed.data.id) {
    const { data, error } = await supabase.from("symptom_records").update(row).eq("id", parsed.data.id).select("id");
    if (error || !data?.length) {
      return { ...initialFormState, error: "Não foi possível salvar a anotação." };
    }
  } else {
    const { error } = await supabase.from("symptom_records").insert(row);
    if (error) {
      return { ...initialFormState, error: "Não foi possível salvar a anotação." };
    }
  }

  revalidatePath("/sintomas");
  revalidatePath("/inicio");
  redirect("/sintomas");
}

export async function deleteSymptomRecord(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/sintomas");
  }

  const { supabase } = await requireUser();
  await supabase.from("symptom_records").delete().eq("id", id);
  revalidatePath("/sintomas");
  revalidatePath("/inicio");
  redirect("/sintomas");
}

