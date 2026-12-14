"use client";

import { useActionState, useState } from "react";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { logMenuMeal, saveMenuMeal, saveNutritionGoals } from "@/features/menu/actions";
import { mealTypes } from "@/lib/diary-labels";
import { initialFormState } from "@/lib/validations/forms";

export function NutritionGoalForm({ calorieGoal, proteinGoal }: { calorieGoal: string; proteinGoal: string }) {
  const [state, action, pending] = useActionState(saveNutritionGoals, initialFormState);
  const [calories, setCalories] = useState(calorieGoal);
  const [protein, setProtein] = useState(proteinGoal);

  return (
    <form action={action} className="stack-fields">
      <TextField label="Meta de calorias no dia" name="calorie_goal" inputMode="numeric" value={calories} onChange={(event) => setCalories(event.target.value)} error={state.fieldErrors.calorie_goal} />
      <TextField label="Meta de proteína no dia (g)" name="protein_goal_g" inputMode="decimal" value={protein} onChange={(event) => setProtein(event.target.value)} error={state.fieldErrors.protein_goal_g} />
      <p className="text-sm text-muted-foreground">São as metas que você define. O cardápio não calcula uma meta por você.</p>
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      {state.message ? <p role="status" className="text-sm">{state.message}</p> : null}
      <Button type="submit" loading={pending}>Salvar metas</Button>
    </form>
  );
}

export function MenuMealForm() {
  const [state, action, pending] = useActionState(saveMenuMeal, initialFormState);
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");

  return (
    <form action={action} className="stack-fields">
      <TextField label="Nome" name="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required error={state.fieldErrors.name} />
      <TextField label="Calorias" name="calories" inputMode="decimal" value={calories} onChange={(event) => setCalories(event.target.value)} required error={state.fieldErrors.calories} />
      <TextField label="Proteína (g)" name="protein_g" inputMode="decimal" value={protein} onChange={(event) => setProtein(event.target.value)} required error={state.fieldErrors.protein_g} />
      <p className="text-sm text-muted-foreground">Os números são os que você informa. Não há leitura de tabela externa.</p>
      {state.error ? <p role="alert" className="text-sm text-destructive">{state.error}</p> : null}
      <Button type="submit" loading={pending}>Cadastrar refeição</Button>
    </form>
  );
}

export function EatMealForm({ mealId }: { mealId: string }) {
  return (
    <form action={logMenuMeal} className="mt-3 flex flex-wrap items-end gap-2">
      <input type="hidden" name="menu_meal_id" value={mealId} />
      <div className="grid gap-2">
        <label htmlFor={`tipo-${mealId}`} className="text-sm font-medium">Registrar como</label>
        <select id={`tipo-${mealId}`} name="meal_type" defaultValue="lunch" className="select-control">
          {mealTypes.map((meal) => (
            <option key={meal.value} value={meal.value}>{meal.label}</option>
          ))}
        </select>
      </div>
      <Button type="submit" variant="outline">Comi esta</Button>
    </form>
  );
}
