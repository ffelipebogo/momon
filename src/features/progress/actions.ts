"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ACCOUNT_TIMEZONE, dateTimeLocalToIso } from "@/lib/datetime";
import { photoExtension, photoFileError } from "@/lib/photo-file";
import { requireUser } from "@/lib/supabase/session";
import { fieldErrors, initialFormState, readForm, type FormState } from "@/lib/validations/forms";
import { measurementSchema, progressPhotoSchema } from "@/lib/validations/progress";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function missingTable(error: { code?: string } | null) {
  return (
    error?.code === "PGRST204" ||
    error?.code === "42703" ||
    error?.code === "42P01" ||
    error?.code === "PGRST205"
  );
}

export async function saveMeasurement(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = measurementSchema.safeParse(readForm(formData));
  if (!parsed.success) return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  const { supabase } = await requireUser();
  const recordedAt = dateTimeLocalToIso(parsed.data.recorded_at, ACCOUNT_TIMEZONE);
  if (!recordedAt) return { ...initialFormState, fieldErrors: { recorded_at: "Informe data e hora." } };
  const { error } = await supabase.from("body_measurements").insert({
    name: parsed.data.name,
    value_cm: parsed.data.value_cm,
    recorded_at: recordedAt,
  });
  if (missingTable(error)) {
    return { ...initialFormState, error: "As medidas nomeadas entram depois da migration nova." };
  }
  if (error) return { ...initialFormState, error: "Não foi possível guardar a medida." };
  revalidatePath("/medidas");
  redirect("/medidas");
}

export async function deleteMeasurement(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!uuid.test(id)) redirect("/medidas");
  const { supabase } = await requireUser();
  await supabase.from("body_measurements").delete().eq("id", id);
  revalidatePath("/medidas");
  redirect("/medidas");
}

export async function saveProgressPhoto(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = progressPhotoSchema.safeParse(readForm(formData));
  if (!parsed.success) return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return { ...initialFormState, fieldErrors: { photo: "Escolha uma foto." } };
  }
  const fileError = photoFileError(file);
  if (fileError) return { ...initialFormState, fieldErrors: { photo: fileError } };
  const extension = photoExtension(file.type);
  if (!extension) return { ...initialFormState, fieldErrors: { photo: "A foto precisa ser JPG, PNG ou WebP." } };

  const { supabase, userId } = await requireUser();
  const recordedAt = dateTimeLocalToIso(parsed.data.recorded_at, ACCOUNT_TIMEZONE);
  if (!recordedAt) return { ...initialFormState, fieldErrors: { recorded_at: "Informe data e hora." } };

  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  const uploaded = await supabase.storage.from("progress-photos").upload(path, file, { contentType: file.type, upsert: false });
  if (uploaded.error) return { ...initialFormState, error: "Não foi possível guardar a foto. Falta a migration nova." };

  const { error } = await supabase.from("progress_photos").insert({ photo_path: path, recorded_at: recordedAt });
  if (error) {
    await supabase.storage.from("progress-photos").remove([path]);
    if (missingTable(error)) return { ...initialFormState, error: "As fotos de progresso entram depois da migration nova." };
    return { ...initialFormState, error: "Não foi possível guardar a foto." };
  }
  revalidatePath("/fotos");
  redirect("/fotos");
}

export async function deleteProgressPhoto(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!uuid.test(id)) redirect("/fotos");
  const { supabase } = await requireUser();
  const { data } = await supabase.from("progress_photos").select("photo_path").eq("id", id).maybeSingle();
  await supabase.from("progress_photos").delete().eq("id", id);
  if (data?.photo_path) await supabase.storage.from("progress-photos").remove([data.photo_path]);
  revalidatePath("/fotos");
  redirect("/fotos");
}

