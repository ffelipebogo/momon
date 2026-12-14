"use client";

import { useActionState, useState } from "react";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { saveMeasurement, saveProgressPhoto } from "@/features/progress/actions";
import { ACCOUNT_TIMEZONE, formatDateTimeLocal } from "@/lib/datetime";
import { initialFormState } from "@/lib/validations/forms";

export function MeasurementForm() {
  const [state, action, pending] = useActionState(saveMeasurement, initialFormState);
  const [recordedAt, setRecordedAt] = useState(formatDateTimeLocal(new Date().toISOString(), ACCOUNT_TIMEZONE));

  return (
    <form action={action} className="stack-fields">
      <TextField label="Medida" name="name" list="nomes-de-medida" maxLength={40} required error={state.fieldErrors.name} />
      <datalist id="nomes-de-medida">
        <option value="Cintura" />
        <option value="Quadril" />
        <option value="Braço" />
        <option value="Coxa" />
      </datalist>
      <TextField label="Centímetros" name="value_cm" inputMode="decimal" required error={state.fieldErrors.value_cm} />
      <TextField
        label="Data e hora"
        id="medida-recorded-at"
        name="recorded_at"
        type="datetime-local"
        value={recordedAt}
        onChange={(event) => setRecordedAt(event.target.value)}
        required
        error={state.fieldErrors.recorded_at}
      />
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" loading={pending}>Guardar medida</Button>
    </form>
  );
}

export function ProgressPhotoForm() {
  const [state, action, pending] = useActionState(saveProgressPhoto, initialFormState);
  const [recordedAt, setRecordedAt] = useState(formatDateTimeLocal(new Date().toISOString(), ACCOUNT_TIMEZONE));

  return (
    <form action={action} className="stack-fields">
      <div className="grid gap-2">
        <label htmlFor="progress-photo" className="text-sm font-medium">Foto</label>
        <input id="progress-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" required className="text-sm" />
        {state.fieldErrors.photo ? <p role="alert" className="text-sm text-destructive">{state.fieldErrors.photo}</p> : null}
      </div>
      <TextField
        label="Data e hora"
        id="foto-recorded-at"
        name="recorded_at"
        type="datetime-local"
        value={recordedAt}
        onChange={(event) => setRecordedAt(event.target.value)}
        required
        error={state.fieldErrors.recorded_at}
      />
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" loading={pending}>Guardar foto</Button>
    </form>
  );
}
