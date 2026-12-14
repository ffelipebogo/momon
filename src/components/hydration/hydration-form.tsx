"use client";

import { useActionState, useState } from "react";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { saveHydration } from "@/features/hydration/actions";
import { initialFormState } from "@/lib/validations/forms";

export type HydrationFormDefaults = {
  id: string;
  amount_ml: string;
  recorded_at: string;
  lista: string;
};

export function HydrationForm({ defaults }: { defaults: HydrationFormDefaults }) {
  const [state, action, pending] = useActionState(saveHydration, initialFormState);
  const [values, setValues] = useState(defaults);
  const editing = defaults.id !== "";

  return (
    <form action={action} className="stack-fields">
      <input type="hidden" name="id" value={values.id} />
      <input type="hidden" name="lista" value={values.lista} />
      <TextField
        label="Volume (ml)"
        name="amount_ml"
        inputMode="numeric"
        value={values.amount_ml}
        onChange={(event) => setValues((current) => ({ ...current, amount_ml: event.target.value }))}
        required
        error={state.fieldErrors.amount_ml}
      />
      <TextField
        label="Data e hora"
        name="recorded_at"
        type="datetime-local"
        value={values.recorded_at}
        onChange={(event) => setValues((current) => ({ ...current, recorded_at: event.target.value }))}
        required
        error={state.fieldErrors.recorded_at}
      />
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" loading={pending}>
        {editing ? "Salvar água" : "Registrar volume"}
      </Button>
    </form>
  );
}
