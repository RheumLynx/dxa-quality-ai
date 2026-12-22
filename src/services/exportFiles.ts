import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";

export async function exportPdf(html: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    await Print.printAsync({ html });
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  try {
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      UTI: ".pdf",
      dialogTitle: "Informe de revisión DXA",
    });
  } finally {
    try {
      const file = new File(uri);
      if (file.exists) file.delete();
    } catch {
      /* Caché temporal. */
    }
  }
}
export async function exportJson(
  filename: string,
  value: unknown,
): Promise<void> {
  if (!(await Sharing.isAvailableAsync()))
    throw new Error(
      "El dispositivo no permite compartir archivos en este momento.",
    );
  const file = new File(Paths.cache, filename);
  file.create({ overwrite: true });
  await file.write(JSON.stringify(value, null, 2));
  try {
    await Sharing.shareAsync(file.uri, {
      mimeType: "application/json",
      UTI: "public.json",
      dialogTitle: "Etiquetas de revisión DXA",
    });
  } finally {
    try {
      if (file.exists) file.delete();
    } catch {
      /* Caché temporal. */
    }
  }
}
