"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ACCOUNT_TIMEZONE, dateTimeLocalToIso } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";
import {
  applicationSchema,
  fieldErrors,
  initialFormState,
  medicationSchema,
  readForm,
  type FormState,
} from "@/lib/validations/forms";

function blankToNull(value: string | null) {
  return value === "" || value === null ? null : value;
}

export async function saveMedication(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = medicationSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase } = await requireUser();
  const row = {
    name: parsed.data.name,
    presentation: parsed.data.presentation,
    dosage_description: parsed.data.dosage_description,
    frequency: parsed.data.frequency,
    start_date: parsed.data.start_date,
    end_date: parsed.data.end_date,
    notes: blankToNull(parsed.data.notes),
    active: formData.get("active") === "on",
  };

  if (parsed.data.id) {
    const { data, error } = await supabase
      .from("medications")
      .update(row)
      .eq("id", parsed.data.id)
      .select("id");
    if (error || !data?.length) {
      return { ...initialFormState, error: "Não foi possível salvar o medicamento." };
    }
  } else {
    const { error } = await supabase.from("medications").insert(row);
    if (error) {
      return { ...initialFormState, error: "Não foi possível salvar o medicamento." };
    }
  }

  revalidatePath("/tratamento");
  revalidatePath("/inicio");
  redirect("/tratamento");
}

function treatmentPath(formData: FormData) {
  return formData.get("lista") === "em-uso" ? "/tratamento?lista=em-uso" : "/tratamento";
}

export async function saveApplication(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = applicationSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase } = await requireUser();
  const appliedAt = dateTimeLocalToIso(parsed.data.applied_at, ACCOUNT_TIMEZONE);
  if (!appliedAt) {
    return { ...initialFormState, fieldErrors: { applied_at: "Informe data e hora." } };
  }

  const row = {
    medication_id: parsed.data.medication_id,
    dosage: parsed.data.dosage,
    dosage_unit: parsed.data.dosage_unit,
    application_site: parsed.data.application_site,
    applied_at: appliedAt,
    notes: blankToNull(parsed.data.notes),
  };

  if (parsed.data.id) {
    const { data, error } = await supabase
      .from("applications")
      .update(row)
      .eq("id", parsed.data.id)
      .select("id");
    if (error || !data?.length) {
      return { ...initialFormState, error: "Não foi possível salvar a aplicação." };
    }
  } else {
    const { error } = await supabase.from("applications").insert(row);
    if (error) {
      return { ...initialFormState, error: "Não foi possível salvar a aplicação." };
    }
  }

  revalidatePath("/tratamento");
  redirect(treatmentPath(formData));
}

export async function deleteApplication(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    redirect(treatmentPath(formData));
  }

  const { supabase } = await requireUser();
  await supabase.from("applications").delete().eq("id", id);
  revalidatePath("/tratamento");
  redirect(treatmentPath(formData));
}

export async function deleteMedication(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/tratamento");
  }

  const { supabase } = await requireUser();
  await supabase.from("medications").delete().eq("id", id);
  revalidatePath("/tratamento");
  revalidatePath("/inicio");
  redirect("/tratamento");
}

