"use client";

import { useActionState } from "react";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { changePassword, updateProfile } from "@/features/profile/actions";
import { activityLevels, goalPaces } from "@/lib/profile-options";
import { initialFormState } from "@/lib/validations/forms";

export type ProfileDefaults = {
  full_name: string;
  birth_date: string;
  height_cm: string;
  initial_weight_kg: string;
  goal_weight_kg: string;
  goal_pace: string;
  activity_level: string;
  hydration_goal_ml: string;
};

function SelectField({
  id,
  label,
  defaultValue,
  children,
  error,
}: {
  id: string;
  label: string;
  defaultValue: string;
  children: React.ReactNode;
  error?: string;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <select id={id} name={id} defaultValue={defaultValue} className="select-control">
        {children}
      </select>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="panel grid gap-5">
      <div>
        <h2 className="section-title">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <div className="stack-fields">{children}</div>
    </section>
  );
}

export function ProfileForm({ defaults }: { defaults: ProfileDefaults }) {
  const [state, action, pending] = useActionState(updateProfile, initialFormState);

  return (
    <form action={action} className="grid gap-7">
      <Section title="Sobre você" description="Como o diário te chama e a data de nascimento.">
        <TextField
          label="Nome"
          name="full_name"
          defaultValue={defaults.full_name}
          autoComplete="name"
          required
          error={state.fieldErrors.full_name}
        />
        <TextField
          label="Data de nascimento"
          name="birth_date"
          type="date"
          defaultValue={defaults.birth_date}
          error={state.fieldErrors.birth_date}
        />
      </Section>

      <Section
        title="Corpo e meta"
        description="Medidas e a meta de peso que você definiu. O ritmo é só preferência."
      >
        <TextField
          label="Altura (cm)"
          name="height_cm"
          inputMode="decimal"
          defaultValue={defaults.height_cm}
          error={state.fieldErrors.height_cm}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Peso inicial (kg)"
            name="initial_weight_kg"
            inputMode="decimal"
            defaultValue={defaults.initial_weight_kg}
            error={state.fieldErrors.initial_weight_kg}
          />
          <TextField
            label="Meta de peso (kg)"
            name="goal_weight_kg"
            inputMode="decimal"
            defaultValue={defaults.goal_weight_kg}
            error={state.fieldErrors.goal_weight_kg}
          />
        </div>
        <SelectField
          id="goal_pace"
          label="Ritmo da meta"
          defaultValue={defaults.goal_pace}
          error={state.fieldErrors.goal_pace}
        >
          <option value="">Prefiro não dizer</option>
          {goalPaces.map((pace) => (
            <option key={pace.value} value={pace.value}>
              {pace.label}
            </option>
          ))}
        </SelectField>
        <p className="-mt-2 text-sm text-muted-foreground">
          É o ritmo que você quer. Não prevê data nem muda o gráfico.
        </p>
      </Section>

      <Section title="Rotina" description="Atividade e a meta de água do dia.">
        <SelectField
          id="activity_level"
          label="Atividade"
          defaultValue={defaults.activity_level}
          error={state.fieldErrors.activity_level}
        >
          <option value="">Prefiro não dizer</option>
          {activityLevels.map((level) => (
            <option key={level.value} value={level.value}>
              {level.label}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Meta de água (ml)"
          name="hydration_goal_ml"
          inputMode="numeric"
          defaultValue={defaults.hydration_goal_ml}
          required
          error={state.fieldErrors.hydration_goal_ml}
        />
      </Section>

      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p role="status" className="text-sm text-foreground">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto sm:justify-self-start">
        Salvar perfil
      </Button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initialFormState);

  return (
    <form action={action} className="stack-fields">
      <TextField
        label="Nova senha"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        error={state.fieldErrors.password}
      />
      <TextField
        label="Confirmar senha"
        name="confirmation"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        error={state.fieldErrors.confirmation}
      />
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p role="status" className="text-sm text-foreground">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" variant="outline" loading={pending} className="w-full sm:w-auto">
        Alterar senha
      </Button>
    </form>
  );
}
