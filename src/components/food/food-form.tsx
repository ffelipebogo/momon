"use client";

import { useActionState, useState } from "react";
import { SelectField } from "@/components/forms/select-field";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveFood } from "@/features/food/actions";
import { mealTypes } from "@/lib/diary-labels";
import { initialFormState } from "@/lib/validations/forms";

export type FoodFormDefaults = {
  id: string;
  meal_type: string;
  description: string;
  quantity: string;
  calories: string;
  protein_g: string;
  carbohydrates_g: string;
  fats_g: string;
  recorded_at: string;
  lista: string;
  dia: string;
};

export function FoodForm({ defaults }: { defaults: FoodFormDefaults }) {
  const [state, action, pending] = useActionState(saveFood, initialFormState);
  const [values, setValues] = useState(defaults);
  const editing = defaults.id !== "";

  function text(name: "description" | "quantity" | "calories" | "protein_g" | "carbohydrates_g" | "fats_g" | "recorded_at") {
    return (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setValues((current) => ({ ...current, [name]: value }));
    };
  }

  return (
    <form action={action} className="stack-fields">
      <input type="hidden" name="id" value={values.id} />
      <input type="hidden" name="lista" value={values.lista} />
      <input type="hidden" name="dia" value={values.dia} />
      <SelectField
        label="Refeição"
        name="meal_type"
        value={values.meal_type}
        onChange={(event) => setValues((current) => ({ ...current, meal_type: event.target.value }))}
        error={state.fieldErrors.meal_type}
      >
        {mealTypes.map((meal) => (
          <option key={meal.value} value={meal.value}>
            {meal.label}
          </option>
        ))}
      </SelectField>
      <div className="grid gap-2">
        <Label htmlFor="description">O que você comeu</Label>
        <Textarea
          id="description"
          name="description"
          value={values.description}
          onChange={text("description")}
          maxLength={500}
          required
          aria-invalid={state.fieldErrors.description ? true : undefined}
          aria-describedby={state.fieldErrors.description ? "description-error" : undefined}
        />
        {state.fieldErrors.description ? (
          <p id="description-error" role="alert" className="text-sm text-destructive">
            {state.fieldErrors.description}
          </p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <label htmlFor="meal-photo" className="text-sm font-medium">Foto do prato</label>
        <input id="meal-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" />
        <p className="text-sm text-muted-foreground">A análise de imagem ainda não está ligada. A foto fica no registro. Calorias e proteína continuam as que você informar, ou a estimativa quando houver análise. Estimativa não é medição.</p>
        {state.fieldErrors.photo ? <p role="alert" className="text-sm text-destructive">{state.fieldErrors.photo}</p> : null}
      </div>
      <TextField label="Quantidade anotada" name="quantity" value={values.quantity} onChange={text("quantity")} maxLength={80} error={state.fieldErrors.quantity} />
      <TextField label="Calorias, se você souber" name="calories" inputMode="decimal" value={values.calories} onChange={text("calories")} error={state.fieldErrors.calories} />
      <TextField label="Proteína (g), se você souber" name="protein_g" inputMode="decimal" value={values.protein_g} onChange={text("protein_g")} error={state.fieldErrors.protein_g} />
      <TextField label="Carboidrato (g), se você souber" name="carbohydrates_g" inputMode="decimal" value={values.carbohydrates_g} onChange={text("carbohydrates_g")} error={state.fieldErrors.carbohydrates_g} />
      <TextField label="Gordura (g), se você souber" name="fats_g" inputMode="decimal" value={values.fats_g} onChange={text("fats_g")} error={state.fieldErrors.fats_g} />
      <TextField label="Data e hora" name="recorded_at" type="datetime-local" value={values.recorded_at} onChange={text("recorded_at")} required error={state.fieldErrors.recorded_at} />
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" loading={pending}>
        {editing ? "Salvar refeição" : "Registrar refeição"}
      </Button>
    </form>
  );
}
