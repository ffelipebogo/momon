import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { suggestMenu } from "./menu-suggest.ts";

describe("combinação do cardápio", () => {
  it("usa só as refeições cadastradas e não passa da meta de calorias", () => {
    const result = suggestMenu(
      [
        { id: "1", name: "Ovos", calories: 300, proteinG: 25 },
        { id: "2", name: "Arroz", calories: 400, proteinG: 8 },
        { id: "3", name: "Frango", calories: 500, proteinG: 40 },
      ],
      900,
      60,
    );
    assert.equal(result.calories <= 900, true);
    assert.deepEqual(result.meals.map((meal) => meal.name), ["Ovos", "Frango"]);
    assert.equal(result.reachesProtein, true);
  });
});
