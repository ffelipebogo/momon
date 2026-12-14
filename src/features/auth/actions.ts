"use server";

import { redirect } from "next/navigation";
import { authErrorMessage } from "@/lib/auth/errors";
import { requestOrigin } from "@/lib/auth/origin";
import { safeNextPath } from "@/lib/auth/paths";
import { createClient } from "@/lib/supabase/server";
import {
  fieldErrors,
  forgotSchema,
  initialFormState,
  loginSchema,
  readForm,
  resetSchema,
  signupSchema,
  type FormState,
} from "@/lib/validations/forms";

export async function login(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { ...initialFormState, error: authErrorMessage(error.message) };
  }

  redirect(safeNextPath(parsed.data.next));
}

export async function signup(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const origin = await requestOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.full_name },
      emailRedirectTo: `${origin}/auth/callback?next=/comecar`,
    },
  });

  if (error) {
    return { ...initialFormState, error: authErrorMessage(error.message) };
  }

  if (!data.session) {
    return {
      ...initialFormState,
      message: "Enviamos um link para confirmar o e-mail. Abra a mensagem para continuar.",
    };
  }

  redirect("/comecar");
}

export async function requestPasswordReset(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = forgotSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const origin = await requestOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/redefinir-senha`,
  });

  if (error) {
    return { ...initialFormState, error: authErrorMessage(error.message) };
  }

  return {
    ...initialFormState,
    message: "Se este e-mail tiver uma conta, o link de redefinição está a caminho.",
  };
}

export async function resetPassword(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return { ...initialFormState, fieldErrors: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    return { ...initialFormState, error: "Este link não vale mais. Peça outro." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { ...initialFormState, error: authErrorMessage(error.message) };
  }

  redirect("/inicio");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/entrar");
}
