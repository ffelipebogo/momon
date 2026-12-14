"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ACCOUNT_TIMEZONE, dateTimeLocalToIso } from "@/lib/datetime";
import { estimateMealPhoto } from "@/lib/meal-photo";
import { photoExtension, photoFileError } from "@/lib/photo-file";
import { requireUser } from "@/lib/supabase/session";
import { fieldErrors, foodSchema, initialFormState, readForm, type FormState } from "@/lib/validations/forms";

function oneDecimal(value: number) {
  return Math.round(value * 10) / 10;
}

function returnPath(formData: FormData) {
  const params = new URLSearchParams();
  if (formData.get("lista") === "tudo") params.set("lista", "tudo");
  const day = String(formData.get("dia") ?? "");
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) params.set("dia", day);
  const query = params.toString();
  return query ? `/alimentacao?${query}` : "/alimentacao";
}

export async function saveFood(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = foodSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const { supabase, userId } = await requireUser();
  const recordedAt = dateTimeLocalToIso(parsed.data.recorded_at, ACCOUNT_TIMEZONE);
  if (!recordedAt) {
    return { ...initialFormState, fieldErrors: { recorded_at: "Informe data e hora." } };
  }

  const file = formData.get("photo");
  let photoPath: string | null = null;
  let calories = parsed.data.calories;
  let protein = parsed.data.protein_g;
  let estimate = false;
  if (file instanceof File && file.size > 0) {
    const fileError = photoFileError(file);
    if (fileError) return { ...initialFormState, fieldErrors: { photo: fileError } };
    const extension = photoExtension(file.type);
    if (!extension) return { ...initialFormState, fieldErrors: { photo: "A foto precisa ser JPG, PNG ou WebP." } };
    photoPath = `${userId}/${crypto.randomUUID()}.${extension}`;
    const uploaded = await supabase.storage.from("meal-photos").upload(photoPath, file, { contentType: file.type, upsert: false });
    if (uploaded.error) return { ...initialFormState, error: "Não foi possível guardar a foto. Falta a migration nova." };
    const analyzed = await estimateMealPhoto(file);
    if (analyzed.available) {
      if (calories === null) {
        calories = analyzed.calories;
        estimate = true;
      }
      if (protein === null) {
        protein = analyzed.proteinG;
        estimate = true;
      }
    }
  }

  const row = {
    meal_type: parsed.data.meal_type,
    description: parsed.data.description,
    quantity: parsed.data.quantity,
    calories: calories === null ? null : oneDecimal(calories),
    protein_g: protein === null ? null : oneDecimal(protein),
    carbohydrates_g: parsed.data.carbohydrates_g === null ? null : oneDecimal(parsed.data.carbohydrates_g),
    fats_g: parsed.data.fats_g === null ? null : oneDecimal(parsed.data.fats_g),
    recorded_at: recordedAt,
    ...(photoPath ? { photo_path: photoPath, nutrition_estimate: estimate } : {}),
  };

  if (parsed.data.id) {
    const { data, error } = await supabase.from("food_records").update(row).eq("id", parsed.data.id).select("id");
    if ((error?.code === "PGRST204" || error?.code === "42703") && photoPath) {
      const withoutPhoto = {
        meal_type: row.meal_type,
        description: row.description,
        quantity: row.quantity,
        calories: row.calories,
        protein_g: row.protein_g,
        carbohydrates_g: row.carbohydrates_g,
        fats_g: row.fats_g,
        recorded_at: row.recorded_at,
      };
      const retry = await supabase.from("food_records").update(withoutPhoto).eq("id", parsed.data.id).select("id");
      await supabase.storage.from("meal-photos").remove([photoPath]);
      if (retry.error || !retry.data?.length) return { ...initialFormState, error: "Não foi possível salvar a refeição." };
    } else if (error || !data?.length) {
      if (photoPath) await supabase.storage.from("meal-photos").remove([photoPath]);
      return { ...initialFormState, error: "Não foi possível salvar a refeição." };
    }
  } else {
    const { error } = await supabase.from("food_records").insert(row);
    if ((error?.code === "PGRST204" || error?.code === "42703") && photoPath) {
      const withoutPhoto = {
        meal_type: row.meal_type,
        description: row.description,
        quantity: row.quantity,
        calories: row.calories,
        protein_g: row.protein_g,
        carbohydrates_g: row.carbohydrates_g,
        fats_g: row.fats_g,
        recorded_at: row.recorded_at,
      };
      const retry = await supabase.from("food_records").insert(withoutPhoto);
      if (photoPath) await supabase.storage.from("meal-photos").remove([photoPath]);
      if (retry.error) return { ...initialFormState, error: "Não foi possível salvar a refeição." };
    } else if (error) {
      if (photoPath) await supabase.storage.from("meal-photos").remove([photoPath]);
      return { ...initialFormState, error: "Não foi possível salvar a refeição." };
    }
  }

  revalidatePath("/alimentacao");
  revalidatePath("/inicio");
  redirect(returnPath(formData));
}

export async function deleteFood(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    redirect(returnPath(formData));
  }

  const { supabase } = await requireUser();
  const existing = await supabase.from("food_records").select("photo_path").eq("id", id).maybeSingle();
  await supabase.from("food_records").delete().eq("id", id);
  if (existing.data?.photo_path) await supabase.storage.from("meal-photos").remove([existing.data.photo_path]);
  revalidatePath("/alimentacao");
  revalidatePath("/inicio");
  redirect(returnPath(formData));
}
