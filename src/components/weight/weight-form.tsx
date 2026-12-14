"use client";

import { useActionState } from "react";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveWeight } from "@/features/weight/actions";
import { initialFormState } from "@/lib/validations/forms";

export type WeightFormDefaults = {
  id: string;
  weight_kg: string;
  body_fat_percentage: string;
  waist_cm: string;
  hip_cm: string;
  notes: string;
  recorded_at: string;
};

export function WeightForm({ defaults }: { defaults: WeightFormDefaults }) {
  const [state, action, pending] = useActionState(saveWeight, initialFormState);
  const editing = defaults.id !== "";

  return (
    <form action={action} className="stack-fields">
      <input type="hidden" name="id" value={defaults.id} />
      <TextField
        label="Peso (kg)"
        name="weight_kg"
        inputMode="decimal"
        defaultValue={defaults.weight_kg}
        required
        error={state.fieldErrors.weight_kg}
      />
      <TextField
        label="Data e hora"
        name="recorded_at"
        type="datetime-local"
        defaultValue={defaults.recorded_at}
        required
        error={state.fieldErrors.recorded_at}
      />
      <TextField
        label="Gordura corporal (%)"
        name="body_fat_percentage"
        inputMode="decimal"
        defaultValue={defaults.body_fat_percentage}
        error={state.fieldErrors.body_fat_percentage}
      />
      <TextField
        label="Cintura (cm)"
        name="waist_cm"
        inputMode="decimal"
        defaultValue={defaults.waist_cm}
        error={state.fieldErrors.waist_cm}
      />
      <TextField
        label="Quadril (cm)"
        name="hip_cm"
        inputMode="decimal"
        defaultValue={defaults.hip_cm}
        error={state.fieldErrors.hip_cm}
      />
      <div className="grid gap-2">
        <Label htmlFor="notes">Observação</Label>
        <Textarea
          id="notes"
          name="notes"
          defaultValue={defaults.notes}
          maxLength={2000}
          aria-invalid={state.fieldErrors.notes ? true : undefined}
          aria-describedby={state.fieldErrors.notes ? "notes-error" : undefined}
        />
        {state.fieldErrors.notes ? (
          <p id="notes-error" role="alert" className="text-sm text-destructive">
            {state.fieldErrors.notes}
          </p>
        ) : null}
      </div>
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" loading={pending}>
        {editing ? "Salvar registro" : "Registrar peso"}
      </Button>
    </form>
  );
}
