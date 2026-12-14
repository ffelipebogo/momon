"use client";

import { useActionState } from "react";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { resetPassword } from "@/features/auth/actions";
import { initialFormState } from "@/lib/validations/forms";

export function ResetForm() {
  const [state, action, pending] = useActionState(resetPassword, initialFormState);

  return (
    <form action={action} className="stack-fields">
      <TextField
        label="Nova senha"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        error={state.fieldErrors.password}
      />
      <TextField
        label="Confirmar senha"
        name="confirmation"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        error={state.fieldErrors.confirmation}
      />
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" loading={pending}>
        Salvar senha
      </Button>
    </form>
  );
}
