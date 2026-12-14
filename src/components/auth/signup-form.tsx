"use client";

import { useActionState } from "react";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { signup } from "@/features/auth/actions";
import { initialFormState } from "@/lib/validations/forms";

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, initialFormState);

  return (
    <form action={action} className="stack-fields">
      <TextField
        label="Nome"
        name="full_name"
        autoComplete="name"
        required
        error={state.fieldErrors.full_name}
      />
      <TextField
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={state.fieldErrors.email}
      />
      <TextField
        label="Senha"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        error={state.fieldErrors.password}
      />
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p role="status" className="text-sm text-foreground">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" loading={pending}>
        Criar conta
      </Button>
    </form>
  );
}
