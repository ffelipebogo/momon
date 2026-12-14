import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { frequencyInterval, remainingWords, shiftLocalDateTime } from "./next-dose-interval.ts";

describe("contagem até a próxima aplicação", () => {
  it("soma sete dias na frequência semanal", () => {
    assert.equal(shiftLocalDateTime("2026-12-01T12:00", "Semanal"), "2026-12-08T12:00");
    assert.equal(shiftLocalDateTime("2026-12-01T12:00", "A cada duas semanas"), "2026-12-15T12:00");
    assert.equal(shiftLocalDateTime("2026-01-31T12:00", "Mensal"), "2026-03-03T12:00");
  });

  it("não inventa intervalo para outro", () => {
    assert.equal(frequencyInterval("Ainda não sei"), null);
    assert.equal(shiftLocalDateTime("2026-12-01T12:00", "de vez em quando"), null);
  });

  it("diz dias e horas que faltam", () => {
    assert.equal(remainingWords(2 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000), "2 dias e 3 horas");
  });
});
