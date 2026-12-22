import { criteriaFor } from "./catalog";
import type { Box, LocalImage, Point, Region, Review } from "./types";

export function createReview(region: Region = "hip"): Review {
  return {
    studyCode: "",
    patientCode: "",
    imageCode: "",
    reviewerCode: "",
    reading: "first",
    region,
    laterality: "unknown",
    captureOrigin: "unknown",
    manufacturer: "",
    equipmentModel: "",
    software: "",
    roiVisible: "unknown",
    image: null,
    deidentifiedConfirmed: false,
    findings: criteriaFor(region).map((c) => ({
      criterionId: c.id,
      label: "unreviewed",
      severity: "unreviewed",
      comment: "",
    })),
    boxes: [],
    globalLabel: "pending",
    rationale: "",
  };
}

export function changeRegion(review: Review, region: Region): Review {
  if (review.region === region) return review;
  return {
    ...review,
    region,
    laterality: "unknown",
    findings: createReview(region).findings,
    boxes: [],
    globalLabel: "pending",
    rationale: "",
  };
}

/**
 * Al sustituir una captura se descartan los códigos y datos de la anterior para
 * no atribuir la nueva imagen a otro paciente. En la primera importación se
 * conserva lo que el usuario ya haya escrito.
 */
export function replaceImage(review: Review, image: LocalImage): Review {
  if (!review.image) return { ...review, image, deidentifiedConfirmed: false };
  return {
    ...createReview(review.region),
    reviewerCode: review.reviewerCode,
    reading: review.reading,
    image,
  };
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
export function rectangleBetween(
  start: Point,
  end: Point,
): Pick<Box, "x" | "y" | "width" | "height"> | null {
  if (![start.x, start.y, end.x, end.y].every(Number.isFinite)) return null;
  const sx = clamp(start.x),
    sy = clamp(start.y),
    ex = clamp(end.x),
    ey = clamp(end.y);
  const width = Math.abs(ex - sx),
    height = Math.abs(ey - sy);
  if (width < 0.005 || height < 0.005) return null;
  return { x: Math.min(sx, ex), y: Math.min(sy, ey), width, height };
}

export function isValidBox(box: Box): boolean {
  return (
    [box.x, box.y, box.width, box.height].every(Number.isFinite) &&
    box.x >= 0 &&
    box.y >= 0 &&
    box.width > 0 &&
    box.height > 0 &&
    box.x + box.width <= 1.000001 &&
    box.y + box.height <= 1.000001
  );
}

export function validateReview(review: Review, forReport = false): string[] {
  const errors: string[] = [];
  for (const [label, code] of [
    ["Estudio", review.studyCode],
    ["Paciente", review.patientCode],
    ["Imagen", review.imageCode],
    ["Evaluador", review.reviewerCode],
  ]) {
    if (!/^[A-Za-z0-9_-]{1,48}$/.test(code))
      errors.push(
        `${label}: introduce un código de 1–48 letras, números, guiones o guiones bajos.`,
      );
  }
  if (!review.image) errors.push("Selecciona una captura de imagen.");
  if (!review.deidentifiedConfirmed)
    errors.push(
      "Confirma que has retirado los identificadores visibles y que tienes autorización para utilizar la imagen.",
    );
  if (review.captureOrigin === "unknown")
    errors.push("Indica el origen de la captura.");
  const ids = new Set(criteriaFor(review.region).map((c) => c.id));
  if (
    review.findings.length !== ids.size ||
    new Set(review.findings.map((f) => f.criterionId)).size !== ids.size ||
    review.findings.some((f) => !ids.has(f.criterionId))
  )
    errors.push("La ficha no corresponde a la región seleccionada.");
  if (review.boxes.some((b) => !isValidBox(b) || !ids.has(b.criterionId)))
    errors.push("Revisa las coordenadas o el criterio de las anotaciones.");
  if (forReport && review.globalLabel === "pending")
    errors.push("Registra el dictamen global del experto antes de exportar.");
  return errors;
}

/**
 * Avisos de coherencia interna de la ficha. No son reglas clínicas: no bloquean
 * la exportación ni modifican las etiquetas o el dictamen del experto.
 */
export function reviewWarnings(review: Review): string[] {
  const warnings: string[] = [];
  const title = (id: string) =>
    criteriaFor(review.region).find((c) => c.id === id)?.title ?? id;
  for (const f of review.findings) {
    if (f.label === "adequate" && f.severity === "potentially_invalidating")
      warnings.push(
        `«${title(f.criterionId)}» figura como adecuada y potencialmente invalidante.`,
      );
    if (
      f.label === "not_applicable" &&
      review.boxes.some((b) => b.criterionId === f.criterionId)
    )
      warnings.push(
        `«${title(f.criterionId)}» figura como no aplicable, pero tiene marcas en la imagen.`,
      );
  }
  if (
    review.globalLabel === "correct" &&
    review.findings.some((f) => f.severity === "potentially_invalidating")
  )
    warnings.push(
      "El dictamen global es «Correcta», pero hay criterios registrados como potencialmente invalidantes.",
    );
  return warnings;
}

export function reviewProgress(review: Review) {
  const reviewed = review.findings.filter(
    (f) => f.label !== "unreviewed",
  ).length;
  const pendingSeverity = review.findings.filter(
    (f) => f.label !== "not_applicable" && f.severity === "unreviewed",
  ).length;
  return {
    reviewed,
    total: review.findings.length,
    complete:
      reviewed === review.findings.length &&
      pendingSeverity === 0 &&
      review.globalLabel !== "pending",
  };
}
