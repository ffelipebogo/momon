"use client";

import { useState } from "react";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { doseShortcuts, doseUnsure, frequencyChoices, medicationBrands } from "@/lib/treatment-options";

function knownChoice(value: string, options: readonly string[]) {
  return options.includes(value);
}

export function MedicationNameField({
  name = "name",
  defaultValue,
  required = false,
  error,
}: {
  name?: string;
  defaultValue: string;
  required?: boolean;
  error?: string;
}) {
  const listed = knownChoice(defaultValue, medicationBrands);
  const [choice, setChoice] = useState(defaultValue === "" ? "" : listed ? defaultValue : "outro");
  const [custom, setCustom] = useState(listed ? "" : defaultValue);
  const submitted = choice === "outro" ? custom : choice;

  return (
    <div className="stack-fields">
      <div className="grid gap-2">
        <Label htmlFor={`${name}-choice`}>Medicamento</Label>
        <select
          id={`${name}-choice`}
          className="select-control"
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
        >
          <option value="">Escolha</option>
          {medicationBrands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
          <option value="outro">Outro</option>
        </select>
      </div>
      {choice === "outro" ? (
        <TextField
          label="Nome"
          name={name}
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          required={required}
          maxLength={120}
          error={error}
        />
      ) : (
        <input type="hidden" name={name} value={submitted} />
      )}
      {choice !== "outro" && error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function DoseShortcuts({
  id,
  value,
  onPick,
}: {
  id: string;
  value: string;
  onPick: (value: string) => void;
}) {
  const selected = doseShortcuts.includes(value as (typeof doseShortcuts)[number]) || value === doseUnsure ? value : "";

  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium" id={id}>
        Atalhos de dose
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby={id}>
        {doseShortcuts.map((dose) => (
          <Button key={dose} type="button" variant={selected === dose ? "default" : "outline"} onClick={() => onPick(dose)} aria-pressed={selected === dose}>
            {dose}
          </Button>
        ))}
        <Button type="button" variant={selected === "" ? "default" : "outline"} onClick={() => onPick("")} aria-pressed={selected === ""}>
          Dose personalizada
        </Button>
        <Button type="button" variant={selected === doseUnsure ? "default" : "outline"} onClick={() => onPick(doseUnsure)} aria-pressed={selected === doseUnsure}>
          Ainda não sei
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">O atalho só preenche o texto. Não calcula nem indica dose.</p>
    </div>
  );
}

export function DoseTextField({
  id,
  name = "dosage_description",
  defaultValue,
  error,
}: {
  id: string;
  name?: string;
  defaultValue: string;
  error?: string;
}) {
  const [value, setValue] = useState(defaultValue);

  return (
    <div className="stack-fields">
      <DoseShortcuts id={id} value={value} onPick={setValue} />
      <TextField
        label="Dose anotada"
        name={name}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={200}
        error={error}
      />
    </div>
  );
}

export function FrequencyField({
  defaultValue,
  error,
}: {
  defaultValue: string;
  error?: string;
}) {
  const listed = knownChoice(defaultValue, frequencyChoices);
  const [choice, setChoice] = useState(defaultValue === "" ? "" : listed ? defaultValue : "outro");
  const [custom, setCustom] = useState(listed ? "" : defaultValue);

  return (
    <div className="stack-fields">
      <div className="grid gap-2">
        <Label htmlFor="frequency-choice">Frequência</Label>
        <select
          id="frequency-choice"
          className="select-control"
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
        >
          <option value="">Escolha</option>
          {frequencyChoices.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
          <option value="outro">Outro</option>
        </select>
      </div>
      {choice === "outro" ? (
        <TextField
          label="Frequência anotada"
          name="frequency"
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          maxLength={120}
          error={error}
        />
      ) : (
        <input type="hidden" name="frequency" value={choice} />
      )}
      {choice !== "outro" && error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
