"use client";

import { useActionState, useState } from "react";
import { TextField } from "@/components/forms/text-field";
import { DoseShortcuts } from "@/components/treatment/choice-fields";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveApplication } from "@/features/treatment/actions";
import { doseShortcuts, doseUnsure } from "@/lib/treatment-options";
import { initialFormState } from "@/lib/validations/forms";

export type ApplicationFormDefaults = {
  id: string;
  medication_id: string;
  dosage: string;
  dosage_unit: string;
  application_site: string;
  applied_at: string;
  notes: string;
  lista: string;
};

export function ApplicationForm({ defaults }: { defaults: ApplicationFormDefaults }) {
  const [state, action, pending] = useActionState(saveApplication, initialFormState);
  const [values, setValues] = useState(defaults);
  const editing = defaults.id !== "";

  function text(name: "dosage" | "dosage_unit" | "application_site" | "applied_at" | "notes") {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [name]: value }));
    };
  }

  return (
    <form action={action} className="mt-5 stack-fields border-t border-border pt-5">
      <input type="hidden" name="id" value={values.id} />
      <input type="hidden" name="medication_id" value={values.medication_id} />
      <input type="hidden" name="lista" value={values.lista} />
      <DoseShortcuts
        id={`atalhos-aplicacao-${values.id || values.medication_id}`}
        value={doseShortcutValue(values.dosage, values.dosage_unit)}
        onPick={(next) => setValues((current) => ({ ...current, ...splitDoseShortcut(next) }))}
      />
      <TextField
        label="Dose anotada"
        name="dosage"
        value={values.dosage}
        onChange={text("dosage")}
        maxLength={80}
        error={state.fieldErrors.dosage}
      />
      <TextField
        label="Unidade anotada"
        name="dosage_unit"
        value={values.dosage_unit}
        onChange={text("dosage_unit")}
        maxLength={40}
        error={state.fieldErrors.dosage_unit}
      />
      <TextField
        label="Local"
        name="application_site"
        value={values.application_site}
        onChange={text("application_site")}
        maxLength={80}
        error={state.fieldErrors.application_site}
      />
      <TextField
        label="Data e hora"
        name="applied_at"
        type="datetime-local"
        value={values.applied_at}
        onChange={text("applied_at")}
        required
        error={state.fieldErrors.applied_at}
      />
      <div className="grid gap-2">
        <Label htmlFor={`notes-${values.medication_id}`}>Observação</Label>
        <Textarea
          id={`notes-${values.medication_id}`}
          name="notes"
          value={values.notes}
          onChange={text("notes")}
          maxLength={2000}
          aria-invalid={state.fieldErrors.notes ? true : undefined}
          aria-describedby={state.fieldErrors.notes ? `notes-${values.medication_id}-error` : undefined}
        />
        {state.fieldErrors.notes ? (
          <p id={`notes-${values.medication_id}-error`} role="alert" className="text-sm text-destructive">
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
        {editing ? "Salvar aplicação" : "Registrar aplicação"}
      </Button>
    </form>
  );
}

function doseShortcutValue(dosage: string, unit: string) {
  if (dosage === doseUnsure) return doseUnsure;
  const combined = unit === "mg" ? `${dosage} mg` : "";
  return doseShortcuts.includes(combined as (typeof doseShortcuts)[number]) ? combined : "";
}

function splitDoseShortcut(next: string) {
  if (next === doseUnsure) return { dosage: doseUnsure, dosage_unit: "" };
  if (next.endsWith(" mg")) return { dosage: next.slice(0, -3), dosage_unit: "mg" };
  return { dosage: "", dosage_unit: "" };
}
