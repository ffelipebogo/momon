export const mealTypes = [
  { value: "breakfast", label: "Café da manhã" },
  { value: "lunch", label: "Almoço" },
  { value: "dinner", label: "Jantar" },
  { value: "snack", label: "Lanche" },
] as const;

export const reminderTypes = [
  { value: "record", label: "Registro" },
  { value: "hydration", label: "Água" },
  { value: "event", label: "Evento" },
] as const;

export const recurrences = [
  { value: "", label: "Uma vez" },
  { value: "daily", label: "Todo dia" },
  { value: "weekly", label: "Toda semana" },
  { value: "monthly", label: "Todo mês" },
] as const;

export const intensities = [
  { value: "1", label: "1 — bem leve" },
  { value: "2", label: "2 — leve" },
  { value: "3", label: "3 — moderada" },
  { value: "4", label: "4 — forte" },
  { value: "5", label: "5 — muito forte" },
] as const;

export function labelOf(options: readonly { value: string; label: string }[], value: string) {
  return options.find((item) => item.value === value)?.label ?? value;
}
