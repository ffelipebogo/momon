import { z } from "zod";

export type FormState = {
  error: string | null;
  message: string | null;
  fieldErrors: Record<string, string>;
};

export const initialFormState: FormState = {
  error: null,
  message: null,
  fieldErrors: {},
};

export function fieldErrors(error: z.ZodError) {
  const flat = error.flatten().fieldErrors as Record<string, string[] | undefined>;
  return Object.fromEntries(
    Object.entries(flat).flatMap(([key, messages]) =>
      messages?.[0] ? [[key, messages[0]]] : [],
    ),
  );
}

const password = z.string().min(8, "A senha precisa ter pelo menos 8 caracteres.");

const optionalText = z.string().trim();

function optionalDecimal(max: number, message: string) {
  return optionalText.transform((value, ctx) => {
    if (value === "") return null;
    const number = Number(value.replace(",", "."));
    if (!Number.isFinite(number) || number <= 0 || number >= max) {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return number;
  });
}

function optionalDate(message: string) {
  return optionalText.transform((value, ctx) => {
    if (value === "") return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return value;
  });
}

export const loginSchema = z.object({
  email: z.email("E-mail inválido."),
  password: z.string().min(1, "Digite a senha."),
  next: z.string().optional(),
});

export const signupSchema = z.object({
  full_name: z.string().trim().min(1, "Diga como quer ser chamado.").max(120, "Nome longo demais."),
  email: z.email("E-mail inválido."),
  password,
});

export const forgotSchema = z.object({
  email: z.email("E-mail inválido."),
});

export const resetSchema = z
  .object({
    password,
    confirmation: z.string(),
  })
  .refine((value) => value.password === value.confirmation, {
    path: ["confirmation"],
    message: "As senhas não conferem.",
  });

const activity = z
  .string()
  .trim()
  .transform((value) => (value === "" ? null : value))
  .refine(
    (value) =>
      value === null ||
      ["sedentary", "light", "moderate", "active", "very_active"].includes(value),
    { message: "Escolha um nível de atividade." },
  );

const goalPace = z
  .string()
  .trim()
  .transform((value) => (value === "" ? null : value))
  .refine((value) => value === null || ["unhurried", "own_pace", "faster"].includes(value), {
    message: "Escolha um ritmo.",
  });

export const onboardingSchema = z.object({
  full_name: z.string().trim().max(120, "Nome longo demais."),
  birth_date: optionalDate("Data de nascimento inválida.").refine(
    (value) => value === null || value <= new Date().toISOString().slice(0, 10),
    { message: "A data de nascimento não pode ser no futuro." },
  ),
  height_cm: optionalDecimal(300, "Altura fora do intervalo."),
  initial_weight_kg: optionalDecimal(700, "Peso inicial fora do intervalo."),
  current_weight_kg: optionalDecimal(700, "Peso atual fora do intervalo."),
  goal_weight_kg: optionalDecimal(700, "Meta fora do intervalo."),
  goal_pace: goalPace,
  activity_level: activity,
  medication_name: z.string().trim().max(120, "Nome longo demais."),
  dosage_description: z.string().trim().max(200, "Dose longa demais.").transform((value) => (value === "" ? null : value)),
  frequency: z.string().trim().max(120, "Frequência longa demais.").transform((value) => (value === "" ? null : value)),
  treatment_start_date: optionalDate("Data de início inválida."),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Diga como quer ser chamado.").max(120, "Nome longo demais."),
  birth_date: optionalDate("Data de nascimento inválida.").refine(
    (value) => value === null || value <= new Date().toISOString().slice(0, 10),
    { message: "A data de nascimento não pode ser no futuro." },
  ),
  height_cm: optionalDecimal(300, "Altura fora do intervalo."),
  initial_weight_kg: optionalDecimal(700, "Peso inicial fora do intervalo."),
  goal_weight_kg: optionalDecimal(700, "Meta fora do intervalo."),
  goal_pace: goalPace,
  activity_level: activity,
  hydration_goal_ml: z.string().trim().transform((value, ctx) => {
    const number = Number(value);
    if (!Number.isInteger(number) || number < 200 || number > 8000) {
      ctx.addIssue({
        code: "custom",
        message: "A meta de água fica entre 200 e 8000 ml.",
      });
      return z.NEVER;
    }
    return number;
  }),
});

function requiredDecimal(max: number, message: string) {
  return z.string().trim().min(1, message).transform((value, ctx) => {
    const number = Number(value.replace(",", "."));
    if (!Number.isFinite(number) || number <= 0 || number >= max) {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return number;
  });
}

function optionalPercent(message: string) {
  return optionalText.transform((value, ctx) => {
    if (value === "") return null;
    const number = Number(value.replace(",", "."));
    if (!Number.isFinite(number) || number < 0 || number > 100) {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return number;
  });
}

const recordId = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value),
    "Registro inválido.",
  );

function optionalBounded(max: number, message: string) {
  return z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value === "" ? null : value));
}

export const medicationSchema = z
  .object({
    id: recordId,
    name: z.string().trim().min(1, "Diga o nome.").max(120, "Nome longo demais."),
    presentation: optionalBounded(120, "A apresentação passa de 120 caracteres."),
    dosage_description: optionalBounded(200, "A dose anotada passa de 200 caracteres."),
    frequency: optionalBounded(120, "A frequência anotada passa de 120 caracteres."),
    start_date: optionalDate("Data de início inválida."),
    end_date: optionalDate("Data de término inválida."),
    notes: z.string().trim().max(2000, "A observação passa de 2000 caracteres."),
  })
  .refine(
    (value) => value.start_date === null || value.end_date === null || value.end_date >= value.start_date,
    { path: ["end_date"], message: "O término não pode ser antes do início." },
  );

const uuidText = z
  .string()
  .trim()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, "Escolha um medicamento.");

export const applicationSchema = z.object({
  id: recordId,
  medication_id: uuidText,
  dosage: optionalBounded(80, "A dose anotada passa de 80 caracteres."),
  dosage_unit: optionalBounded(40, "A unidade passa de 40 caracteres."),
  application_site: optionalBounded(80, "O local passa de 80 caracteres."),
  applied_at: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora."),
  notes: z.string().trim().max(2000, "A observação passa de 2000 caracteres."),
});

function optionalNonNegative(max: number, message: string) {
  return optionalText.transform((value, ctx) => {
    if (value === "") return null;
    const number = Number(value.replace(",", "."));
    if (!Number.isFinite(number) || number < 0 || number > max) {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return number;
  });
}

function requiredInt(min: number, max: number, message: string) {
  return z
    .string()
    .trim()
    .min(1, message)
    .transform((value, ctx) => {
      if (!/^\d+$/.test(value)) {
        ctx.addIssue({ code: "custom", message });
        return z.NEVER;
      }
      const number = Number(value);
      if (number < min || number > max) {
        ctx.addIssue({ code: "custom", message });
        return z.NEVER;
      }
      return number;
    });
}

const dateTimeLocal = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora.");

const mealType = z.string().trim().refine((value) => ["breakfast", "lunch", "dinner", "snack"].includes(value), {
  message: "Escolha a refeição.",
});

export const foodSchema = z.object({
  id: recordId,
  meal_type: mealType,
  description: z.string().trim().min(1, "Descreva o que você comeu.").max(500, "A descrição passa de 500 caracteres."),
  quantity: optionalBounded(80, "A quantidade passa de 80 caracteres."),
  calories: optionalNonNegative(20000, "As calorias ficam entre 0 e 20000."),
  protein_g: optionalNonNegative(2000, "A proteína fica entre 0 e 2000 g."),
  carbohydrates_g: optionalNonNegative(2000, "O carboidrato fica entre 0 e 2000 g."),
  fats_g: optionalNonNegative(2000, "A gordura fica entre 0 e 2000 g."),
  recorded_at: dateTimeLocal,
});

export const hydrationSchema = z.object({
  id: recordId,
  amount_ml: requiredInt(1, 5000, "O volume fica entre 1 e 5000 ml."),
  recorded_at: dateTimeLocal,
});

export const symptomNameSchema = z.object({
  name: z.string().trim().min(1, "Diga o sintoma.").max(80, "O nome passa de 80 caracteres."),
});

export const symptomRecordSchema = z.object({
  id: recordId,
  symptom_id: z.string().trim().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, "Escolha um sintoma."),
  intensity: requiredInt(1, 5, "A intensidade vai de 1 a 5."),
  notes: z.string().trim().max(2000, "A observação passa de 2000 caracteres."),
  recorded_at: dateTimeLocal,
});

const reminderType = z.string().trim().refine((value) => ["record", "hydration", "event"].includes(value), {
  message: "Escolha o tipo.",
});

export const reminderSchema = z.object({
  id: recordId,
  title: z.string().trim().min(1, "Diga o lembrete.").max(120, "O título passa de 120 caracteres."),
  description: optionalBounded(500, "A descrição passa de 500 caracteres."),
  reminder_type: reminderType,
  scheduled_at: dateTimeLocal,
  recurrence: z
    .string()
    .trim()
    .refine((value) => value === "" || ["daily", "weekly", "monthly"].includes(value), {
      message: "Escolha a repetição.",
    }),
});

export const weightSchema = z.object({
  id: recordId,
  weight_kg: requiredDecimal(700, "O peso precisa ser maior que 0 e menor que 700 kg."),
  body_fat_percentage: optionalPercent("A gordura fica entre 0 e 100%."),
  waist_cm: optionalDecimal(400, "A cintura fica acima de 0 e abaixo de 400 cm."),
  hip_cm: optionalDecimal(400, "O quadril fica acima de 0 e abaixo de 400 cm."),
  notes: z.string().trim().max(2000, "A observação passa de 2000 caracteres."),
  recorded_at: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Informe data e hora."),
});

export function readForm(formData: FormData) {
  return Object.fromEntries(formData.entries());
}
