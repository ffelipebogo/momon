"use client";

import { useActionState, useState } from "react";
import { TextField } from "@/components/forms/text-field";
import { DoseTextField, FrequencyField, MedicationNameField } from "@/components/treatment/choice-fields";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveMedication } from "@/features/treatment/actions";
import { initialFormState } from "@/lib/validations/forms";

export type MedicationFormDefaults = {
  id: string;
  name: string;
  presentation: string;
  dosage_description: string;
  frequency: string;
  start_date: string;
  end_date: string;
  notes: string;
  active: boolean;
};

export function MedicationForm({ defaults }: { defaults: MedicationFormDefaults }) {
  const [state, action, pending] = useActionState(saveMedication, initialFormState);
  const [values, setValues] = useState(defaults);
  const editing = defaults.id !== "";

  function text(name: keyof MedicationFormDefaults) {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [name]: value }));
    };
  }

  return (
    <form action={action} className="stack-fields">
      <input type="hidden" name="id" value={values.id} />
      <MedicationNameField name="name" defaultValue={defaults.name} required error={state.fieldErrors.name} />
      <TextField
        label="Apresentação"
        name="presentation"
        value={values.presentation}
        onChange={text("presentation")}
        maxLength={120}
        error={state.fieldErrors.presentation}
      />
      <DoseTextField id={`dose-med-${defaults.id || "novo"}`} defaultValue={defaults.dosage_description} error={state.fieldErrors.dosage_description} />
      <FrequencyField defaultValue={defaults.frequency} error={state.fieldErrors.frequency} />
      <TextField
        label="Início"
        name="start_date"
        type="date"
        value={values.start_date}
        onChange={text("start_date")}
        error={state.fieldErrors.start_date}
      />
      <TextField
        label="Término"
        name="end_date"
        type="date"
        value={values.end_date}
        onChange={text("end_date")}
        error={state.fieldErrors.end_date}
      />
      <div className="grid gap-2">
        <Label htmlFor="notes">Observação</Label>
        <Textarea
          id="notes"
          name="notes"
          value={values.notes}
          onChange={text("notes")}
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
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          name="active"
          checked={values.active}
          onChange={(event) => setValues((current) => ({ ...current, active: event.target.checked }))}
          className="size-5 accent-primary"
        />
        Em uso
      </label>
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" loading={pending}>
        {editing ? "Salvar medicamento" : "Cadastrar"}
      </Button>
    </form>
  );
}
