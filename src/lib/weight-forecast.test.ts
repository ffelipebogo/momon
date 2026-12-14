import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { forecastGoal } from "./weight-forecast.ts";

describe("projeção da meta", () => {
  it("projeta a data a partir de dois pesos", () => {
    const result = forecastGoal(
      [
        { at: "2026-12-01T12:00:00.000Z", kg: 80 },
        { at: "2026-12-15T12:00:00.000Z", kg: 78 },
      ],
      74,
    );
    assert.equal(result.kind, "date");
    if (result.kind !== "date") return;
    assert.equal(Math.round(result.kgPerWeek * 10) / 10, -1);
    assert.equal(result.arrivesAt.slice(0, 10), "2027-01-12");
  });

  it("não inventa data sem dois pesos ou com o peso indo para o lado oposto", () => {
    assert.equal(forecastGoal([{ at: "2026-12-01T12:00:00.000Z", kg: 80 }], 74).kind, "need-two");
    assert.equal(
      forecastGoal(
        [
          { at: "2026-12-01T12:00:00.000Z", kg: 78 },
          { at: "2026-12-15T12:00:00.000Z", kg: 80 },
        ],
        74,
      ).kind,
      "away",
    );
  });
});
