"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ACCOUNT_TIMEZONE, dateTimeLocalToIso } from "@/lib/datetime";
import { requireUser } from "@/lib/supabase/session";
import {
  fieldErrors,
  initialFormState,
  readForm,
  reminderSchema,
  type FormState,
} from "@/lib/validations/forms";

export async function saveReminder(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = reminderSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase } = await requireUser();
  const scheduledAt = dateTimeLocalToIso(parsed.data.scheduled_at, ACCOUNT_TIMEZONE);
  if (!scheduledAt) {
    return { ...initialFormState, fieldErrors: { scheduled_at: "Informe data e hora." } };
  }

  const row = {
    title: parsed.data.title,
    description: parsed.data.description,
    reminder_type: parsed.data.reminder_type,
    scheduled_at: scheduledAt,
    recurrence: parsed.data.recurrence === "" ? null : parsed.data.recurrence,
    enabled: formData.get("enabled") === "on",
  };

  if (parsed.data.id) {
    const { data, error } = await supabase.from("reminders").update(row).eq("id", parsed.data.id).select("id");
    if (error || !data?.length) {
      return { ...initialFormState, error: "Não foi possível salvar o lembrete." };
    }
  } else {
    const { error } = await supabase.from("reminders").insert(row);
    if (error) {
      return { ...initialFormState, error: "Não foi possível salvar o lembrete." };
    }
  }

  revalidatePath("/lembretes");
  revalidatePath("/inicio");
  redirect("/lembretes");
}

export async function deleteReminder(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    redirect("/lembretes");
  }

  const { supabase } = await requireUser();
  await supabase.from("reminders").delete().eq("id", id);
  revalidatePath("/lembretes");
  revalidatePath("/inicio");
  redirect("/lembretes");
}

