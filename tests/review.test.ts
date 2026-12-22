import assert from "node:assert/strict";
import test from "node:test";
import { CATALOG, criteriaFor } from "../src/domain/catalog";
import {
  changeRegion,
  createReview,
  isValidBox,
  rectangleBetween,
  replaceImage,
  reviewProgress,
  reviewWarnings,
  validateReview,
} from "../src/domain/review";
import type { Review } from "../src/domain/types";
import { getModelStatus } from "../src/services/inference";
import { buildDatasetRecord, buildReport } from "../src/services/report";

const png =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=";
function ready(): Review {
  return {
    ...createReview(),
    studyCode: "EST_01",
    patientCode: "P_01",
    imageCode: "IMG_01",
    reviewerCode: "R_01",
    captureOrigin: "digital",
    deidentifiedConfirmed: true,
    globalLabel: "incorrect",
    image: {
      uri: "file:///private/cache/source.png",
      dataUrl: png,
      width: 1,
      height: 1,
      mimeType: "image/png",
    },
  };
}

test("el catálogo separa cadera y columna y mantiene identificadores únicos", () => {
  assert.equal(criteriaFor("hip").length, 11);
  assert.equal(criteriaFor("lumbar").length, 11);
  assert.equal(new Set(CATALOG.map((c) => c.id)).size, 22);
  assert.ok(CATALOG.every((c) => c.sourceSection === "3.3"));
});
test("una revisión nueva no presupone normalidad ni emite un dictamen", () => {
  const review = createReview();
  assert.equal(review.globalLabel, "pending");
  assert.ok(
    review.findings.every(
      (f) => f.label === "unreviewed" && f.severity === "unreviewed",
    ),
  );
  assert.equal(reviewProgress(review).complete, false);
});
test("cambiar de región retira etiquetas y cajas incompatibles y conserva los códigos", () => {
  const review = ready();
  review.findings[0].label = "defective";
  review.boxes.push({
    id: "b",
    criterionId: "hip_anatomy",
    x: 0.1,
    y: 0.2,
    width: 0.2,
    height: 0.3,
  });
  const next = changeRegion(review, "lumbar");
  assert.equal(next.patientCode, "P_01");
  assert.equal(next.image, review.image);
  assert.equal(next.globalLabel, "pending");
  assert.deepEqual(next.boxes, []);
  assert.ok(
    next.findings.every(
      (f) => f.criterionId.startsWith("lumbar_") && f.label === "unreviewed",
    ),
  );
});
test("sustituir la imagen no hereda códigos, datos ni etiquetas de la anterior", () => {
  const review = ready();
  review.reading = "second";
  review.laterality = "left";
  review.manufacturer = "Equipo";
  review.findings[0].label = "defective";
  const image = { ...review.image!, uri: "file:///otra.png" };
  const next = replaceImage(review, image);
  assert.equal(next.image, image);
  assert.deepEqual(
    [next.studyCode, next.patientCode, next.imageCode, next.manufacturer],
    ["", "", "", ""],
  );
  assert.equal(next.laterality, "unknown");
  assert.equal(next.captureOrigin, "unknown");
  assert.equal(next.deidentifiedConfirmed, false);
  assert.equal(next.globalLabel, "pending");
  assert.equal(next.findings[0].label, "unreviewed");
  assert.equal(next.reviewerCode, "R_01");
  assert.equal(next.reading, "second");
});
test("la primera imagen conserva los códigos ya escritos y exige confirmarla", () => {
  const review = { ...ready(), image: null };
  const next = replaceImage(review, ready().image!);
  assert.equal(next.patientCode, "P_01");
  assert.equal(next.captureOrigin, "digital");
  assert.equal(next.deidentifiedConfirmed, false);
});
test("las incoherencias se avisan sin bloquear ni cambiar la valoración", () => {
  const review = ready();
  assert.deepEqual(reviewWarnings(review), []);
  review.globalLabel = "correct";
  review.findings[0].label = "not_applicable";
  review.findings[1].label = "adequate";
  review.findings[1].severity = "potentially_invalidating";
  review.boxes = [
    {
      id: "b",
      criterionId: review.findings[0].criterionId,
      x: 0.1,
      y: 0.1,
      width: 0.2,
      height: 0.2,
    },
  ];
  assert.equal(reviewWarnings(review).length, 3);
  const record = buildDatasetRecord(review);
  assert.equal(record.manual_global_label, "correct");
  assert.equal(record.findings[1].severity, "potentially_invalidating");
});
test("seleccionar la misma región conserva la revisión", () => {
  const review = ready();
  assert.equal(changeRegion(review, "hip"), review);
});
test("las cajas usan coordenadas normalizadas y admiten un arrastre inverso", () => {
  const rect = rectangleBetween({ x: 0.8, y: 0.9 }, { x: 0.2, y: 0.1 })!;
  assert.equal(rect.x, 0.2);
  assert.equal(rect.y, 0.1);
  assert.ok(Math.abs(rect.width - 0.6) < 1e-8);
  assert.ok(Math.abs(rect.height - 0.8) < 1e-8);
});
test("el arrastre se limita a la imagen y descarta clics sin área", () => {
  assert.deepEqual(rectangleBetween({ x: -0.5, y: -1 }, { x: 1.5, y: 2 }), {
    x: 0,
    y: 0,
    width: 1,
    height: 1,
  });
  assert.equal(rectangleBetween({ x: 0.5, y: 0.5 }, { x: 0.5, y: 0.5 }), null);
  assert.equal(rectangleBetween({ x: NaN, y: 0 }, { x: 1, y: 1 }), null);
});
test("no se exportan cajas fuera de imagen o pertenecientes a otra región", () => {
  const review = ready();
  const box = {
    id: "b",
    criterionId: "lumbar_roi",
    x: 0.9,
    y: 0,
    width: 0.5,
    height: 0.1,
  };
  assert.equal(isValidBox(box), false);
  review.boxes = [box];
  assert.throws(() => buildDatasetRecord(review), /coordenadas/);
});
test("se requieren captura, confirmación y códigos de agrupación antes de revisar", () => {
  assert.ok(validateReview(createReview()).length >= 6);
  const review = ready();
  review.patientCode = "SIP: 123 456";
  assert.ok(validateReview(review).some((e) => e.startsWith("Paciente:")));
});
test("la falta de modelo es distinta de una imagen no valorable", () => {
  const model = getModelStatus();
  assert.equal(model.status, "unavailable");
  assert.equal(model.classification, null);
  assert.equal(model.modelVersion, null);
  assert.deepEqual(model.findings, []);
  const review = ready();
  review.globalLabel = "not_assessable";
  const record = buildDatasetRecord(review);
  assert.equal(record.manual_global_label, "not_assessable");
  assert.equal(record.model.classification, null);
});
test("el JSON conserva el agrupador de paciente y no incluye píxeles, rutas ni nombre original", () => {
  const record = buildDatasetRecord(ready(), new Date("2026-12-22T12:00:00Z"));
  const json = JSON.stringify(record);
  assert.equal(record.patient_group_code, "P_01");
  assert.equal(record.image_code, "IMG_01");
  assert.equal(record.created_at, "2026-12-22T12:00:00.000Z");
  assert.equal(json.includes("base64"), false);
  assert.equal(json.includes("file:///"), false);
  assert.equal(json.includes("source.png"), false);
  assert.equal(record.review_status, "draft");
  assert.equal(record.independent_blinded_review_enforced, false);
});
test("una ficha solo es completa tras registrar calidad, relevancia y dictamen", () => {
  const review = ready();
  review.findings = review.findings.map((f) => ({
    ...f,
    label: "adequate",
    severity: "no_apparent_impact",
  }));
  assert.equal(buildDatasetRecord(review).review_status, "complete");
  review.findings[0].severity = "unreviewed";
  assert.equal(buildDatasetRecord(review).review_status, "draft");
});
test("un criterio no aplicable no obliga a inventar su relevancia", () => {
  const review = ready();
  review.findings = review.findings.map((f) => ({
    ...f,
    label: "not_applicable",
    severity: "unreviewed",
  }));
  assert.equal(reviewProgress(review).complete, true);
});
test("no se deduce el dictamen global a partir de las etiquetas", () => {
  const review = ready();
  review.globalLabel = "pending";
  review.findings = review.findings.map((f) => ({
    ...f,
    label: "adequate",
    severity: "no_apparent_impact",
  }));
  assert.throws(() => buildDatasetRecord(review), /dictamen global/);
});
test("el informe escapa comentarios y metadatos y conserva la procedencia manual", () => {
  const review = ready();
  review.rationale = "<script>alert(1)</script>";
  review.manufacturer = "<img src=x onerror=alert(1)>";
  const html = buildReport(review);
  assert.equal(html.includes("<script>"), false);
  assert.equal(html.includes("<img src=x"), false);
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("revisión manual"));
  assert.ok(html.includes("Modelo de IA no conectado"));
  assert.ok(html.includes("apartados 3.3–3.5"));
});
test("el PDF no incorpora una URL remota inyectada como imagen", () => {
  const review = ready();
  review.image!.dataUrl = "https://example.com/image.png";
  const html = buildReport(review);
  assert.equal(html.includes('src="https://'), false);
  assert.ok(html.includes("Imagen no incorporada"));
});
test("el informe conserva todas las etiquetas y la asociación de cada marca", () => {
  const review = ready();
  review.boxes = [
    {
      id: "box1",
      criterionId: "hip_neck_roi",
      x: 0.1,
      y: 0.2,
      width: 0.3,
      height: 0.4,
    },
  ];
  const html = buildReport(review);
  assert.ok(html.includes("left:10%;top:20%;width:30%;height:40%"));
  assert.ok(html.includes("Posición y orientación de la ROI del cuello"));
  assert.equal(
    buildDatasetRecord(review).annotations[0].criterion_id,
    "hip_neck_roi",
  );
});
