export type SavedMeal = { id: string; name: string; calories: number; proteinG: number };

export function suggestMenu(meals: SavedMeal[], calorieGoal: number, proteinGoal: number) {
  const usable = meals.filter((meal) => meal.calories >= 0 && meal.proteinG >= 0 && meal.name.trim());
  const sorted = [...usable].sort((a, b) => {
    const ratio = (meal: SavedMeal) => (meal.calories === 0 ? meal.proteinG : meal.proteinG / meal.calories);
    return ratio(b) - ratio(a) || a.name.localeCompare(b.name, "pt-BR");
  });
  const chosen: SavedMeal[] = [];
  let calories = 0;
  let protein = 0;
  for (const meal of sorted) {
    if (calories + meal.calories > calorieGoal) continue;
    chosen.push(meal);
    calories += meal.calories;
    protein += meal.proteinG;
    if (protein >= proteinGoal) break;
  }
  return {
    meals: chosen,
    calories,
    protein,
    reachesProtein: proteinGoal <= 0 || protein >= proteinGoal,
  };
}
