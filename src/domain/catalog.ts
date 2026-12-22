import type { Criterion, Region } from "./types";

export const SOURCE_DOCUMENT =
  "Proyecto_DXA_QUALITY_AI_Laboratorio_Innovacion_SER.pdf";
export const SOURCE_VERSION = "1.0 · 20 diciembre 2026";
export const CATALOG_VERSION = "0.1-draft";
// Transcripción operativa del apartado 3.3. No constituye un manual técnico validado.
const definitions: [string, Region, string, string][] = [
  [
    "hip_anatomy",
    "hip",
    "Anatomía y posicionamiento",
    "Identificación de la anatomía proximal femoral",
  ],
  [
    "hip_axis",
    "hip",
    "Anatomía y posicionamiento",
    "Alineación del eje femoral",
  ],
  [
    "hip_rotation",
    "hip",
    "Anatomía y posicionamiento",
    "Signos visuales de rotación",
  ],
  [
    "hip_trochanter",
    "hip",
    "Anatomía y posicionamiento",
    "Prominencia del trocánter menor",
  ],
  [
    "hip_neck",
    "hip",
    "Anatomía y posicionamiento",
    "Visualización del cuello femoral",
  ],
  [
    "hip_neck_roi",
    "hip",
    "Análisis",
    "Posición y orientación de la ROI del cuello",
  ],
  ["hip_total_roi", "hip", "Análisis", "Cobertura de la ROI de cadera total"],
  [
    "hip_roi_limits",
    "hip",
    "Análisis",
    "Relación de las ROI con la anatomía y sus límites",
  ],
  [
    "hip_artifacts",
    "hip",
    "Interferencias",
    "Artefactos o superposiciones visibles",
  ],
  [
    "hip_hardware",
    "hip",
    "Interferencias",
    "Material protésico o de osteosíntesis",
  ],
  [
    "hip_sufficiency",
    "hip",
    "Interferencias",
    "Suficiencia de la imagen para su revisión",
  ],
  [
    "lumbar_region",
    "lumbar",
    "Anatomía y posicionamiento",
    "Reconocimiento de la región lumbar",
  ],
  [
    "lumbar_axis",
    "lumbar",
    "Anatomía y posicionamiento",
    "Alineación de la columna",
  ],
  [
    "lumbar_rotation",
    "lumbar",
    "Anatomía y posicionamiento",
    "Rotación o desviación visible",
  ],
  [
    "lumbar_levels",
    "lumbar",
    "Anatomía y posicionamiento",
    "Identificación de niveles vertebrales",
  ],
  ["lumbar_roi", "lumbar", "Análisis", "Delimitación de las ROI vertebrales"],
  ["lumbar_edges", "lumbar", "Análisis", "Detección de bordes vertebrales"],
  [
    "lumbar_adjacent",
    "lumbar",
    "Análisis",
    "Inclusión de espacios o estructuras adyacentes",
  ],
  [
    "lumbar_consistency",
    "lumbar",
    "Análisis",
    "Consistencia de los niveles analizados",
  ],
  [
    "lumbar_artifacts",
    "lumbar",
    "Interferencias",
    "Artefactos o superposiciones visibles",
  ],
  [
    "lumbar_hardware",
    "lumbar",
    "Interferencias",
    "Material, calcificaciones o cambios estructurales",
  ],
  [
    "lumbar_sufficiency",
    "lumbar",
    "Interferencias",
    "Suficiencia de la imagen para su revisión",
  ],
];
export const CATALOG: Criterion[] = definitions.map(
  ([id, region, domain, title]) => ({
    id,
    region,
    domain,
    title,
    sourceSection: "3.3",
  }),
);
export function criteriaFor(region: Region): Criterion[] {
  return CATALOG.filter((c) => c.region === region);
}
export const REGION_LABELS = { hip: "Cadera", lumbar: "Columna lumbar" };
export const LABEL_LABELS = {
  unreviewed: "Sin revisar",
  adequate: "Adecuada",
  defective: "Defectuosa",
  not_assessable: "No valorable",
  not_applicable: "No aplicable",
};
export const SEVERITY_LABELS = {
  unreviewed: "Sin registrar",
  no_apparent_impact: "Sin repercusión aparente",
  review_needed: "Requiere revisión",
  potentially_invalidating: "Potencialmente invalidante",
};
export const GLOBAL_LABELS = {
  pending: "Sin dictamen",
  correct: "Correcta",
  incorrect: "Incorrecta",
  not_assessable: "No valorable",
};
export const ORIGIN_LABELS = {
  unknown: "Sin especificar",
  digital: "Captura o exportación digital",
  monitor_photo: "Fotografía de monitor",
};
export const READING_LABELS = {
  first: "Evaluador 1",
  second: "Evaluador 2",
  adjudication: "Consenso / tercer evaluador",
};
export const SIDE_LABELS = {
  unknown: "Sin especificar",
  left: "Izquierda",
  right: "Derecha",
};
export const ROI_LABELS = { unknown: "Sin especificar", yes: "Sí", no: "No" };
