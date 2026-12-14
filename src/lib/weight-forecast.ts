export type WeightPoint = { at: string; kg: number };

export type WeightForecast =
  | { kind: "need-two" }
  | { kind: "no-goal" }
  | { kind: "flat"; kgPerWeek: number }
  | { kind: "away"; kgPerWeek: number }
  | { kind: "date"; kgPerWeek: number; arrivesAt: string };

export function forecastGoal(points: WeightPoint[], goalKg: number | null): WeightForecast {
  const sorted = points
    .filter((point) => Number.isFinite(point.kg) && !Number.isNaN(Date.parse(point.at)))
    .sort((a, b) => a.at.localeCompare(b.at));
  if (sorted.length < 2) return { kind: "need-two" };
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const ms = Date.parse(last.at) - Date.parse(first.at);
  if (ms < 60 * 60 * 1000) return { kind: "need-two" };
  const perDay = (last.kg - first.kg) / (ms / 86400000);
  const kgPerWeek = perDay * 7;
  if (goalKg == null || !Number.isFinite(goalKg)) return { kind: "no-goal" };
  if (Math.abs(perDay) < 0.0000001) return { kind: "flat", kgPerWeek };
  const remaining = goalKg - last.kg;
  if (remaining === 0) return { kind: "date", kgPerWeek, arrivesAt: last.at };
  if (Math.sign(remaining) !== Math.sign(perDay)) return { kind: "away", kgPerWeek };
  return { kind: "date", kgPerWeek, arrivesAt: new Date(Date.parse(last.at) + (remaining / perDay) * 86400000).toISOString() };
}
