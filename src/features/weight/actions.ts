"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ACCOUNT_TIMEZONE, dateTimeLocalToIso } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";
import {
  fieldErrors,
  initialFormState,
  readForm,
  weightSchema,
  type FormState,
} from "@/lib/validations/forms";

export async function saveWeight(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = weightSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase } = await requireUser();
  const recordedAt = dateTimeLocalToIso(parsed.data.recorded_at, ACCOUNT_TIMEZONE);
  if (!recordedAt) {
    return { ...initialFormState, fieldErrors: { recorded_at: "Informe data e hora." } };
  }

  const row = {
    weight_kg: parsed.data.weight_kg,
    body_fat_percentage: parsed.data.body_fat_percentage,
    waist_cm: parsed.data.waist_cm,
    hip_cm: parsed.data.hip_cm,
    notes: parsed.data.notes === "" ? null : parsed.data.notes,
    recorded_at: recordedAt,
  };

  if (parsed.data.id) {
    const { data, error } = await supabase
      .from("weight_records")
      .update(row)
      .eq("id", parsed.data.id)
      .select("id");
    if (error || !data?.length) {
      return { ...initialFormState, error: "Não foi possível salvar o registro." };
    }
  } else {
    const { error } = await supabase.from("weight_records").insert(row);
    if (error) {
      return { ...initialFormState, error: "Não foi possível salvar o registro." };
    }
  }

  revalidatePath("/peso");
  revalidatePath("/inicio");
  redirect("/peso");
}

export async function deleteWeight(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/peso");
  }

  const { supabase } = await requireUser();
  await supabase.from("weight_records").delete().eq("id", id);
  revalidatePath("/peso");
  revalidatePath("/inicio");
  redirect("/peso");
}

