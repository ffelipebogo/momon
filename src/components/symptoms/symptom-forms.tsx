"use client";

import { useActionState, useState } from "react";
import { SelectField } from "@/components/forms/select-field";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveSymptomName, saveSymptomRecord } from "@/features/symptoms/actions";
import { intensities } from "@/lib/diary-labels";
import { initialFormState } from "@/lib/validations/forms";

export function SymptomNameForm() {
  const [state, action, pending] = useActionState(saveSymptomName, initialFormState);
  const [name, setName] = useState("");

  return (
    <form action={action} className="stack-fields">
      <TextField
        label="Sintoma seu"
        name="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={80}
        error={state.fieldErrors.name}
      />
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" loading={pending} variant="outline">
        Acrescentar à lista
      </Button>
    </form>
  );
}

export type SymptomOption = { id: string; name: string };

export type SymptomRecordDefaults = {
  id: string;
  symptom_id: string;
  intensity: string;
  notes: string;
  recorded_at: string;
};

export function SymptomRecordForm({
  symptoms,
  defaults,
}: {
  symptoms: SymptomOption[];
  defaults: SymptomRecordDefaults;
}) {
  const [state, action, pending] = useActionState(saveSymptomRecord, initialFormState);
  const [values, setValues] = useState(defaults);
  const editing = defaults.id !== "";

  return (
    <form action={action} className="stack-fields">
      <input type="hidden" name="id" value={values.id} />
      <SelectField
        label="Sintoma"
        name="symptom_id"
        value={values.symptom_id}
        onChange={(event) => setValues((current) => ({ ...current, symptom_id: event.target.value }))}
        required
        error={state.fieldErrors.symptom_id}
      >
        <option value="">Escolha</option>
        {symptoms.map((symptom) => (
          <option key={symptom.id} value={symptom.id}>
            {symptom.name}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Intensidade que você sente"
        name="intensity"
        value={values.intensity}
        onChange={(event) => setValues((current) => ({ ...current, intensity: event.target.value }))}
        error={state.fieldErrors.intensity}
      >
        {intensities.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </SelectField>
      <div className="grid gap-2">
        <Label htmlFor="symptom-notes">Observação</Label>
        <Textarea
          id="symptom-notes"
          name="notes"
          value={values.notes}
          onChange={(event) => setValues((current) => ({ ...current, notes: event.target.value }))}
          maxLength={2000}
          aria-invalid={state.fieldErrors.notes ? true : undefined}
          aria-describedby={state.fieldErrors.notes ? "symptom-notes-error" : undefined}
        />
        {state.fieldErrors.notes ? (
          <p id="symptom-notes-error" role="alert" className="text-sm text-destructive">
            {state.fieldErrors.notes}
          </p>
        ) : null}
      </div>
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
        {editing ? "Salvar anotação" : "Registrar sintoma"}
      </Button>
    </form>
  );
}
