"use client";

import { useActionState, useState } from "react";
import { TextField } from "@/components/forms/text-field";
import { DoseTextField, FrequencyField, MedicationNameField } from "@/components/treatment/choice-fields";
import { Button } from "@/components/ui/button";
import { skipOnboarding, saveOnboarding } from "@/features/profile/actions";
import { activityLevels, goalPaces } from "@/lib/profile-options";
import { initialFormState } from "@/lib/validations/forms";

const steps = [
  { title: "Como quer ser chamado?", fields: ["full_name"] },
  { title: "Nascimento e altura", fields: ["birth_date", "height_cm"] },
  { title: "Peso", fields: ["initial_weight_kg", "current_weight_kg", "goal_weight_kg", "goal_pace"] },
  { title: "Movimento", fields: ["activity_level"] },
  { title: "Tratamento", fields: ["medication_name", "dosage_description", "frequency", "treatment_start_date"] },
] as const;

export function OnboardingWizard({ defaultName }: { defaultName: string }) {
  const [step, setStep] = useState(0);
  const [state, action, pending] = useActionState(saveOnboarding, initialFormState);
  const [seenErrors, setSeenErrors] = useState(state.fieldErrors);
  if (seenErrors !== state.fieldErrors) {
    setSeenErrors(state.fieldErrors);
    const keys = Object.keys(state.fieldErrors);
    const index = steps.findIndex((item) => item.fields.some((field) => keys.includes(field)));
    if (index >= 0) setStep(index);
  }
  const current = steps[step] ?? steps[0];

  return (
    <div>
      <p className="eyebrow">
        Passo {step + 1} de {steps.length}
      </p>
      <div aria-hidden="true" className="mt-3 flex gap-1.5">
        {steps.map((item, index) => (
          <span
            key={item.title}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${index <= step ? "bg-primary" : "bg-foreground/10"}`}
          />
        ))}
      </div>
      <h1 className="mt-5 font-heading text-4xl leading-tight tracking-tight">{current.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Tudo aqui é opcional. Dá para completar o perfil depois.
      </p>
      <form action={action} className="mt-8">
        <fieldset hidden={step !== 0} className="stack-fields border-0 p-0">
          <TextField label="Nome" name="full_name" defaultValue={defaultName} autoComplete="name" error={state.fieldErrors.full_name} />
        </fieldset>
        <fieldset hidden={step !== 1} className="stack-fields border-0 p-0">
          <TextField label="Data de nascimento" name="birth_date" type="date" error={state.fieldErrors.birth_date} />
          <TextField label="Altura (cm)" name="height_cm" inputMode="decimal" error={state.fieldErrors.height_cm} />
        </fieldset>
        <fieldset hidden={step !== 2} className="stack-fields border-0 p-0">
          <TextField label="Peso inicial (kg)" name="initial_weight_kg" inputMode="decimal" error={state.fieldErrors.initial_weight_kg} />
          <TextField label="Peso atual (kg)" name="current_weight_kg" inputMode="decimal" error={state.fieldErrors.current_weight_kg} />
          <TextField label="Meta de peso (kg)" name="goal_weight_kg" inputMode="decimal" error={state.fieldErrors.goal_weight_kg} />
          <div className="grid gap-2">
            <label htmlFor="goal_pace" className="text-sm font-medium">
              Ritmo da meta
            </label>
            <select
              id="goal_pace"
              name="goal_pace"
              className="select-control"
              defaultValue=""
            >
              <option value="">Prefiro não dizer</option>
              {goalPaces.map((pace) => (
                <option key={pace.value} value={pace.value}>
                  {pace.label}
                </option>
              ))}
            </select>
            <p className="text-sm text-muted-foreground">É o ritmo que você quer. Não prevê data nem muda o gráfico.</p>
            {state.fieldErrors.goal_pace ? (
              <p role="alert" className="text-sm text-destructive">
                {state.fieldErrors.goal_pace}
              </p>
            ) : null}
          </div>
        </fieldset>
        <fieldset hidden={step !== 3} className="stack-fields border-0 p-0">
          <div className="grid gap-2">
            <label htmlFor="activity_level" className="text-sm font-medium">
              Nível de atividade
            </label>
            <select
              id="activity_level"
              name="activity_level"
              className="select-control"
              defaultValue=""
            >
              <option value="">Prefiro não dizer</option>
              {activityLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
            {state.fieldErrors.activity_level ? (
              <p role="alert" className="text-sm text-destructive">
                {state.fieldErrors.activity_level}
              </p>
            ) : null}
          </div>
        </fieldset>
        <fieldset hidden={step !== 4} className="stack-fields border-0 p-0">
          <p className="text-sm leading-relaxed text-muted-foreground">
            O Momon só guarda o que você anota. Não indica medicamento, dose ou tratamento.
          </p>
          <MedicationNameField name="medication_name" defaultValue="" error={state.fieldErrors.medication_name} />
          <DoseTextField id="dose-comecar" defaultValue="" error={state.fieldErrors.dosage_description} />
          <FrequencyField defaultValue="" error={state.fieldErrors.frequency} />
          <TextField label="Início do tratamento" name="treatment_start_date" type="date" error={state.fieldErrors.treatment_start_date} />
        </fieldset>
        {state.error ? (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {state.error}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          {step > 0 ? (
            <Button type="button" variant="outline" onClick={() => setStep((value) => value - 1)}>
              Voltar
            </Button>
          ) : null}
          <Button
            key="continuar"
            type="button"
            className={step === steps.length - 1 ? "hidden" : undefined}
            onClick={(event) => {
              event.preventDefault();
              setStep((value) => value + 1);
            }}
          >
            Continuar
          </Button>
          <Button
            key="concluir"
            type="submit"
            className={step === steps.length - 1 ? undefined : "hidden"}
            disabled={step !== steps.length - 1}
            loading={pending}
          >
            Concluir
          </Button>
        </div>
      </form>
      <form action={skipOnboarding} className="mt-4">
        <Button type="submit" variant="ghost">
          Agora não
        </Button>
      </form>
    </div>
  );
}
