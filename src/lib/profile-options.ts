export const goalPaces = [
  { value: "unhurried", label: "Sem pressa" },
  { value: "own_pace", label: "No meu ritmo" },
  { value: "faster", label: "Quero ir mais rápido" },
] as const;

export function goalPaceLabel(value: string | null) {
  return goalPaces.find((pace) => pace.value === value)?.label ?? null;
}

export const activityLevels = [
  { value: "sedentary", label: "Pouco movimento" },
  { value: "light", label: "Leve" },
  { value: "moderate", label: "Moderado" },
  { value: "active", label: "Ativo" },
  { value: "very_active", label: "Muito ativo" },
] as const;

export function activityLabel(value: string | null) {
  return activityLevels.find((level) => level.value === value)?.label ?? null;
}
