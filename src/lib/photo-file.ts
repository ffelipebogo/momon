const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function photoExtension(type: string) {
  return extensions[type] ?? null;
}

export function photoFileError(file: File) {
  if (file.size === 0) return null;
  if (!photoExtension(file.type)) return "A foto precisa ser JPG, PNG ou WebP.";
  if (file.size > 4 * 1024 * 1024) return "A foto passa de 4 MB.";
  return null;
}
