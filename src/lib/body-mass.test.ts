import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bodyMassIndex } from "./body-mass.ts";

describe("IMC", () => {
  it("divide o peso pela altura ao quadrado", () => {
    assert.equal(bodyMassIndex(74.5, 168), 26.4);
  });

  it("não inventa conta sem altura ou peso", () => {
    assert.equal(bodyMassIndex(74.5, 0), null);
    assert.equal(bodyMassIndex(Number.NaN, 168), null);
  });
});
