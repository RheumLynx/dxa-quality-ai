import { File, Paths } from "expo-file-system";
import type { LocalImage } from "../domain/types";

export function cleanupImage(image: LocalImage | null): void {
  if (!image?.uri.startsWith(Paths.cache.uri)) return;
  try {
    const file = new File(image.uri);
    if (file.exists) file.delete();
  } catch {
    /* La caché puede haber sido retirada por el sistema. */
  }
}
