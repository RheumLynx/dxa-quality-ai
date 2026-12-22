import type { LocalImage } from "../domain/types";
export function cleanupImage(image: LocalImage | null): void {
  if (image?.uri.startsWith("blob:")) URL.revokeObjectURL(image.uri);
}
