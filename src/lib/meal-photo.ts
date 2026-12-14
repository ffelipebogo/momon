export type MealPhotoEstimate =
  | { available: false }
  | { available: true; calories: number; proteinG: number };

export async function estimateMealPhoto(file: Blob): Promise<MealPhotoEstimate> {
  void file;
  return { available: false };
}
