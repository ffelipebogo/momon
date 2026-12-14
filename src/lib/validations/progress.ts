import { z } from "zod";

const dateTimeLocal = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora.");

export const measurementSchema = z.object({
  name: z.string().trim().min(1, "Diga o nome da medida.").max(40, "O nome passa de 40 caracteres."),
  value_cm: z.string().trim().min(1, "Informe os centímetros.").transform((value, ctx) => {
    const number = Number(value.replace(",", "."));
    if (!Number.isFinite(number) || number <= 0 || number >= 400) {
      ctx.addIssue({ code: "custom", message: "A medida fica acima de 0 e abaixo de 400 cm." });
      return z.NEVER;
    }
    return Math.round(number * 10) / 10;
  }),
  recorded_at: dateTimeLocal,
});

export const progressPhotoSchema = z.object({
  recorded_at: dateTimeLocal,
});

export const menuMealSchema = z.object({
  name: z.string().trim().min(1, "Diga o nome da refeição.").max(120, "O nome passa de 120 caracteres."),
  calories: z.string().trim().min(1, "Informe as calorias.").transform((value, ctx) => {
    const number = Number(value.replace(",", "."));
    if (!Number.isFinite(number) || number < 0 || number > 20000) {
      ctx.addIssue({ code: "custom", message: "As calorias ficam entre 0 e 20000." });
      return z.NEVER;
    }
    return Math.round(number * 10) / 10;
  }),
  protein_g: z.string().trim().min(1, "Informe a proteína.").transform((value, ctx) => {
    const number = Number(value.replace(",", "."));
    if (!Number.isFinite(number) || number < 0 || number > 2000) {
      ctx.addIssue({ code: "custom", message: "A proteína fica entre 0 e 2000 g." });
      return z.NEVER;
    }
    return Math.round(number * 10) / 10;
  }),
});

export const nutritionGoalSchema = z.object({
  calorie_goal: z.string().trim().transform((value, ctx) => {
    if (value === "") return null;
    const number = Number(value);
    if (!Number.isInteger(number) || number < 0 || number > 20000) {
      ctx.addIssue({ code: "custom", message: "A meta de calorias fica entre 0 e 20000." });
      return z.NEVER;
    }
    return number;
  }),
  protein_goal_g: z.string().trim().transform((value, ctx) => {
    if (value === "") return null;
    const number = Number(value.replace(",", "."));
    if (!Number.isFinite(number) || number < 0 || number > 2000) {
      ctx.addIssue({ code: "custom", message: "A meta de proteína fica entre 0 e 2000 g." });
      return z.NEVER;
    }
    return Math.round(number * 10) / 10;
  }),
});

const mealType = z.string().trim().refine((value) => ["breakfast", "lunch", "dinner", "snack"].includes(value), {
  message: "Escolha a refeição.",
});

export const logMenuMealSchema = z.object({
  menu_meal_id: z.string().trim().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, "Escolha uma refeição."),
  meal_type: mealType,
});
