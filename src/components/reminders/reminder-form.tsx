"use client";

import { useActionState, useState } from "react";
import { SelectField } from "@/components/forms/select-field";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveReminder } from "@/features/reminders/actions";
import { recurrences, reminderTypes } from "@/lib/diary-labels";
import { initialFormState } from "@/lib/validations/forms";

export type ReminderFormDefaults = {
  id: string;
  title: string;
  description: string;
  reminder_type: string;
  scheduled_at: string;
  recurrence: string;
  enabled: boolean;
};

export function ReminderForm({ defaults }: { defaults: ReminderFormDefaults }) {
  const [state, action, pending] = useActionState(saveReminder, initialFormState);
  const [values, setValues] = useState(defaults);
  const editing = defaults.id !== "";

  return (
    <form action={action} className="stack-fields">
      <input type="hidden" name="id" value={values.id} />
      <TextField
        label="Lembrete"
        name="title"
        value={values.title}
        onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
        maxLength={120}
        required
        error={state.fieldErrors.title}
      />
      <SelectField
        label="Tipo"
        name="reminder_type"
        value={values.reminder_type}
        onChange={(event) => setValues((current) => ({ ...current, reminder_type: event.target.value }))}
        error={state.fieldErrors.reminder_type}
      >
        {reminderTypes.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </SelectField>
      <TextField
        label="Data e hora que você escolhe"
        name="scheduled_at"
        type="datetime-local"
        value={values.scheduled_at}
        onChange={(event) => setValues((current) => ({ ...current, scheduled_at: event.target.value }))}
        required
        error={state.fieldErrors.scheduled_at}
      />
      <SelectField
        label="Repetição"
        name="recurrence"
        value={values.recurrence}
        onChange={(event) => setValues((current) => ({ ...current, recurrence: event.target.value }))}
        error={state.fieldErrors.recurrence}
      >
        {recurrences.map((item) => (
          <option key={item.value || "once"} value={item.value}>
            {item.label}
          </option>
        ))}
      </SelectField>
      <div className="grid gap-2">
        <Label htmlFor="reminder-description">Descrição</Label>
        <Textarea
          id="reminder-description"
          name="description"
          value={values.description}
          onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))}
          maxLength={500}
          aria-invalid={state.fieldErrors.description ? true : undefined}
          aria-describedby={state.fieldErrors.description ? "reminder-description-error" : undefined}
        />
        {state.fieldErrors.description ? (
          <p id="reminder-description-error" role="alert" className="text-sm text-destructive">
            {state.fieldErrors.description}
          </p>
        ) : null}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="enabled"
          checked={values.enabled}
          onChange={(event) => setValues((current) => ({ ...current, enabled: event.target.checked }))}
        />
        Ativo
      </label>
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" loading={pending}>
        {editing ? "Salvar lembrete" : "Criar lembrete"}
      </Button>
    </form>
  );
}
