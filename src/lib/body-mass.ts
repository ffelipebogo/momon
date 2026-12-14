export function bodyMassIndex(weightKg: number, heightCm: number) {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm) || weightKg <= 0 || heightCm <= 0) {
    return null;
  }
  const meters = heightCm / 100;
  const value = weightKg / (meters * meters);
  if (!Number.isFinite(value)) return null;
  return Math.round(value * 10) / 10;
}
