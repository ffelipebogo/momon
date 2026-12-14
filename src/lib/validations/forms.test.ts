import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { foodSchema, hydrationSchema, weightSchema } from "./forms.ts";

const when = "2026-12-11T22:30";

describe("validação do diário", () => {
  it("recusa peso zero e aceita vírgula", () => {
    assert.equal(weightSchema.safeParse({ id: "", weight_kg: "0", body_fat_percentage: "", waist_cm: "", hip_cm: "", notes: "", recorded_at: when }).success, false);
    const parsed = weightSchema.safeParse({ id: "", weight_kg: "74,5", body_fat_percentage: "", waist_cm: "", hip_cm: "", notes: "", recorded_at: when });
    assert.equal(parsed.success, true);
    if (parsed.success) assert.equal(parsed.data.weight_kg, 74.5);
  });

  it("não inventa caloria e limita o texto informado", () => {
    const base = { id: "", meal_type: "breakfast", description: "Pão", quantity: "", protein_g: "", carbohydrates_g: "", fats_g: "", recorded_at: when };
    const empty = foodSchema.safeParse({ ...base, description: "  ", calories: "" });
    assert.equal(empty.success, false);
    const known = foodSchema.safeParse({ ...base, calories: "120" });
    assert.equal(known.success, true);
    if (known.success) assert.equal(known.data.calories, 120);
    assert.equal(foodSchema.safeParse({ ...base, calories: "20001" }).success, false);
  });

  it("limita o volume de água", () => {
    assert.equal(hydrationSchema.safeParse({ id: "", amount_ml: "0", recorded_at: when }).success, false);
    assert.equal(hydrationSchema.safeParse({ id: "", amount_ml: "5000", recorded_at: when }).success, true);
    assert.equal(hydrationSchema.safeParse({ id: "", amount_ml: "5001", recorded_at: when }).success, false);
  });
});
