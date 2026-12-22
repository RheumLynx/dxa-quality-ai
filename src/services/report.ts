import {
  CATALOG,
  CATALOG_VERSION,
  GLOBAL_LABELS,
  LABEL_LABELS,
  ORIGIN_LABELS,
  READING_LABELS,
  REGION_LABELS,
  ROI_LABELS,
  SEVERITY_LABELS,
  SIDE_LABELS,
  SOURCE_DOCUMENT,
  SOURCE_VERSION,
} from "../domain/catalog";
import { reviewProgress, validateReview } from "../domain/review";
import type { Review } from "../domain/types";
import { getModelStatus } from "./inference";

export function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );
}
function safeImage(dataUrl: string) {
  return /^data:image\/png;base64,[A-Za-z0-9+/=\r\n]+$/.test(dataUrl)
    ? dataUrl
    : "";
}

export function buildDatasetRecord(review: Review, now = new Date()) {
  const errors = validateReview(review, true);
  if (errors.length) throw new Error(errors.join("\n"));
  return {
    schema_version: "0.1.0",
    catalog_version: CATALOG_VERSION,
    source: {
      document: SOURCE_DOCUMENT,
      version: SOURCE_VERSION,
      sections: ["3.3", "3.4", "3.5"],
    },
    created_at: now.toISOString(),
    purpose: "research_only",
    study_code: review.studyCode,
    patient_group_code: review.patientCode,
    image_code: review.imageCode,
    reviewer_code: review.reviewerCode,
    reading: review.reading,
    review_status: reviewProgress(review).complete ? "complete" : "draft",
    region: review.region,
    laterality: review.region === "hip" ? review.laterality : null,
    capture_origin: review.captureOrigin,
    manufacturer: review.manufacturer || null,
    equipment_model: review.equipmentModel || null,
    software: review.software || null,
    roi_visible: review.roiVisible,
    image: {
      width: review.image!.width,
      height: review.image!.height,
      mime_type: review.image!.mimeType,
    },
    deidentification_confirmed_by_user: review.deidentifiedConfirmed,
    manual_global_label: review.globalLabel,
    manual_rationale: review.rationale,
    findings: review.findings.map((f) => ({
      criterion_id: f.criterionId,
      label: f.label,
      severity: f.severity,
      comment: f.comment,
    })),
    annotations: review.boxes.map((b) => ({
      id: b.id,
      criterion_id: b.criterionId,
      x: b.x,
      y: b.y,
      width: b.width,
      height: b.height,
    })),
    annotation_coordinate_system: "normalized_top_left_xywh",
    model: getModelStatus(),
    recommendation:
      "Revisión profesional obligatoria. Sin aceptación automática de la exploración ni exclusiones vertebrales automáticas.",
    independent_blinded_review_enforced: false,
  };
}

export function buildReport(review: Review, now = new Date()): string {
  const record = buildDatasetRecord(review, now);
  const h = escapeHtml;
  const name = (id: string) => CATALOG.find((c) => c.id === id)?.title || id;
  const image = safeImage(review.image!.dataUrl);
  const boxes = review.boxes
    .map(
      (b, index) =>
        `<div class="box" style="left:${b.x * 100}%;top:${b.y * 100}%;width:${b.width * 100}%;height:${b.height * 100}%"><b>${index + 1}</b></div>`,
    )
    .join("");
  const fields = [
    ["Estudio", review.studyCode],
    ["Código agrupador de paciente", review.patientCode],
    ["Imagen", review.imageCode],
    ["Evaluador", `${review.reviewerCode} · ${READING_LABELS[review.reading]}`],
    ["Región", REGION_LABELS[review.region]],
    [
      "Lateralidad",
      review.region === "hip" ? SIDE_LABELS[review.laterality] : "No aplicable",
    ],
    ["Origen", ORIGIN_LABELS[review.captureOrigin]],
    [
      "Fabricante / equipo",
      `${review.manufacturer || "No consta"} / ${review.equipmentModel || "No consta"}`,
    ],
    ["Software", review.software || "No consta"],
    ["ROI visibles", ROI_LABELS[review.roiVisible]],
    ["Resolución", `${review.image!.width} × ${review.image!.height} px`],
    [
      "Estado de la ficha",
      record.review_status === "complete"
        ? "Completa"
        : "Borrador: quedan etiquetas o relevancias por registrar",
    ],
  ];
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>DXA-QUALITY AI · ${h(review.imageCode)}</title><style>
  @page{size:A4;margin:16mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#192f46;font-size:10px;line-height:1.55;max-width:780px;margin:20px auto;padding:16px}header{border-bottom:3px solid #147e80;padding-bottom:15px}h1{font-size:27px;margin:0}h2{font-size:15px;margin-top:24px;break-after:avoid}.eyebrow{letter-spacing:2px;font-size:9px;color:#147e80}.notice{background:#fff5df;border:1px solid #e6d29e;padding:12px;margin:16px 0}.image{position:relative;max-width:100%;margin:auto;line-height:0}.image img{width:100%;height:auto;display:block}.box{position:absolute;border:2px solid #e09b25}.box b{position:absolute;left:0;top:0;background:#f6b54d;color:#102335;font-size:10px;line-height:14px;padding:0 3px}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:7px;border-bottom:1px solid #dfe7ec;vertical-align:top}th{font-weight:600;background:#f3f6f8}tr{break-inside:avoid}.meta td:first-child{width:45%;color:#64778a}.comment{white-space:pre-wrap}footer{margin-top:24px;border-top:1px solid #dfe7ec;padding-top:12px;color:#64778a;font-size:9px}</style></head><body>
  <header><div class="eyebrow">CONTROL DE CALIDAD TÉCNICA · INVESTIGACIÓN</div><h1>DXA-QUALITY AI</h1><p>Informe de revisión manual · ${h(now.toLocaleString("es-ES"))}</p></header>
  <div class="notice"><strong>Prototipo de investigación. Modelo de IA no conectado.</strong><br>El dictamen, las etiquetas y las marcas de este informe proceden del evaluador. No representan detecciones automáticas. Revisión profesional obligatoria; sin diagnóstico de osteoporosis, aceptación automática ni exclusión vertebral automática.</div>
  <table class="meta">${fields.map(([label, value]) => `<tr><td>${h(label)}</td><td>${h(value)}</td></tr>`).join("")}</table>
  <h2>Dictamen global del experto: ${h(GLOBAL_LABELS[review.globalLabel])}</h2><p class="comment">${h(review.rationale || "Sin comentario global.")}</p>
  <h2>Captura y localizaciones manuales</h2>${image ? `<div class="image" style="max-width:${Math.min(650, (540 * review.image!.width) / review.image!.height)}px"><img alt="Captura DXA revisada" src="${image}">${boxes}</div>` : "<p>Imagen no incorporada: formato de representación no válido.</p>"}
  <p>${review.boxes.length} marcas manuales. Las coordenadas se exportan normalizadas respecto a la imagen completa.</p>
  ${review.boxes.length ? `<ol>${review.boxes.map((b) => `<li>${h(name(b.criterionId))}</li>`).join("")}</ol>` : ""}
  <h2>Ficha estructurada</h2><table><thead><tr><th>Criterio</th><th>Calidad</th><th>Relevancia</th><th>Comentario</th></tr></thead><tbody>${review.findings.map((f) => `<tr><td>${h(name(f.criterionId))}</td><td>${h(LABEL_LABELS[f.label])}</td><td>${h(SEVERITY_LABELS[f.severity])}</td><td class="comment">${h(f.comment || "—")}</td></tr>`).join("")}</tbody></table>
  <div class="notice">Ficha ${record.review_status === "complete" ? "completa" : "en borrador"}. Esta app local no garantiza evaluación ciega independiente ni constituye un conjunto de referencia consensuado. Los criterios operativos y la relevancia están pendientes de consenso del equipo.</div>
  <footer>Fuente: ${h(SOURCE_DOCUMENT)} · ${h(SOURCE_VERSION)} · apartados 3.3–3.5. Catálogo ${CATALOG_VERSION}. La confirmación de retirada de identificadores la realiza el usuario; la aplicación no anonimiza el texto visible.</footer></body></html>`;
}
