"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ACCOUNT_TIMEZONE, dateTimeLocalToIso } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";
import {
  fieldErrors,
  hydrationSchema,
  initialFormState,
  readForm,
  type FormState,
} from "@/lib/validations/forms";

function returnPath(formData: FormData) {
  const lista = formData.get("lista");
  if (lista === "inicio") return "/inicio";
  return lista === "tudo" ? "/hidratacao?lista=tudo" : "/hidratacao";
}

export async function saveHydration(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = hydrationSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase } = await requireUser();
  const recordedAt = dateTimeLocalToIso(parsed.data.recorded_at, ACCOUNT_TIMEZONE);
  if (!recordedAt) {
    return { ...initialFormState, fieldErrors: { recorded_at: "Informe data e hora." } };
  }

  const row = { amount_ml: parsed.data.amount_ml, recorded_at: recordedAt };

  if (parsed.data.id) {
    const { data, error } = await supabase
      .from("hydration_records")
      .update(row)
      .eq("id", parsed.data.id)
      .select("id");
    if (error || !data?.length) {
      return { ...initialFormState, error: "Não foi possível salvar a água." };
    }
  } else {
    const { error } = await supabase.from("hydration_records").insert(row);
    if (error) {
      return { ...initialFormState, error: "Não foi possível salvar a água." };
    }
  }

  revalidatePath("/hidratacao");
  revalidatePath("/inicio");
  redirect(returnPath(formData));
}

export async function addHydration(formData: FormData) {
  const amount = Number(formData.get("amount_ml"));
  if (!Number.isInteger(amount) || amount < 1 || amount > 5000) {
    redirect(returnPath(formData));
  }

  const { supabase } = await requireUser();
  const { error } = await supabase.from("hydration_records").insert({ amount_ml: amount });
  if (error) redirect(returnPath(formData));

  revalidatePath("/hidratacao");
  revalidatePath("/inicio");
  redirect(returnPath(formData));
}

export async function deleteHydration(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    redirect(returnPath(formData));
  }

  const { supabase } = await requireUser();
  await supabase.from("hydration_records").delete().eq("id", id);
  revalidatePath("/hidratacao");
  revalidatePath("/inicio");
  redirect(returnPath(formData));
}

