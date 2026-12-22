import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import type { LocalImage } from "../domain/types";

export async function pickImage(): Promise<LocalImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: false,
    allowsMultipleSelection: false,
    exif: false,
    quality: 1,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset || asset.width < 1 || asset.height < 1)
    throw new Error(
      "No se puede leer esta imagen. Selecciona una captura PNG o JPEG.",
    );
  const supported = asset.mimeType
    ? ["image/png", "image/jpeg", "image/jpg"].includes(
        asset.mimeType.toLowerCase(),
      )
    : /\.(png|jpe?g)$/i.test(asset.fileName || "");
  if (!supported)
    throw new Error(
      "Esta primera versión admite PNG y JPEG. Exporta la captura en uno de esos formatos.",
    );
  if (
    (asset.fileSize || 0) > 20 * 1024 * 1024 ||
    asset.width * asset.height > 16_000_000
  )
    throw new Error(
      "La imagen supera el límite técnico del prototipo: 20 MB o 16 megapíxeles.",
    );
  const context = ImageManipulator.manipulate(asset.uri);
  const rendered = await context.renderAsync();
  const image = await rendered.saveAsync({
    format: SaveFormat.PNG,
    compress: 1,
    base64: true,
  });
  if (!image.base64) throw new Error("No se ha podido preparar la captura.");
  // Recodificación local sin recortes, cambios de contraste ni geometría. No anonimiza texto visible.
  return {
    uri: image.uri,
    dataUrl: `data:image/png;base64,${image.base64}`,
    width: image.width,
    height: image.height,
    mimeType: "image/png",
  };
}
