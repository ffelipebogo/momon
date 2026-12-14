import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calendarDateKey, dateTimeLocalToIso, dayRangeIso, formatDateTimeLocal } from "./datetime.ts";

const zone = "America/Sao_Paulo";

describe("datas no fuso da conta", () => {
  it("volta ao mesmo horário local", () => {
    const local = "2026-12-11T22:30";
    const iso = dateTimeLocalToIso(local, zone);
    assert.equal(iso, "2026-12-12T01:30:00.000Z");
    assert.equal(formatDateTimeLocal(iso ?? "", zone), local);
  });

  it("rejeita hora impossível", () => {
    assert.equal(dateTimeLocalToIso("2026-12-11T25:30", zone), null);
    assert.equal(dayRangeIso("11/12/2026", zone), null);
  });

  it("abre o dia no fuso e fecha no dia seguinte", () => {
    const range = dayRangeIso("2026-12-11", zone);
    assert.ok(range);
    assert.equal(range.start < range.end, true);
    assert.equal(calendarDateKey(new Date(range.start), zone), "2026-12-11");
  });
});
