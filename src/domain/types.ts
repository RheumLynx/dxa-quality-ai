export type Region = "hip" | "lumbar";
export type Label =
  "unreviewed" | "adequate" | "defective" | "not_assessable" | "not_applicable";
export type Severity =
  | "unreviewed"
  | "no_apparent_impact"
  | "review_needed"
  | "potentially_invalidating";
export type GlobalLabel =
  "pending" | "correct" | "incorrect" | "not_assessable";
export type Criterion = {
  id: string;
  region: Region;
  domain: string;
  title: string;
  sourceSection: "3.3";
};
export type Finding = {
  criterionId: string;
  label: Label;
  severity: Severity;
  comment: string;
};
export type Point = { x: number; y: number };
export type Box = {
  id: string;
  criterionId: string;
  x: number;
  y: number;
  width: number;
  height: number;
};
export type LocalImage = {
  uri: string;
  dataUrl: string;
  width: number;
  height: number;
  mimeType: "image/png";
};
export type Review = {
  studyCode: string;
  patientCode: string;
  imageCode: string;
  reviewerCode: string;
  reading: "first" | "second" | "adjudication";
  region: Region;
  laterality: "unknown" | "left" | "right";
  captureOrigin: "unknown" | "digital" | "monitor_photo";
  manufacturer: string;
  equipmentModel: string;
  software: string;
  roiVisible: "unknown" | "yes" | "no";
  image: LocalImage | null;
  deidentifiedConfirmed: boolean;
  findings: Finding[];
  boxes: Box[];
  globalLabel: GlobalLabel;
  rationale: string;
};
export type ModelResult = {
  status: "unavailable";
  modelVersion: null;
  classification: null;
  findings: [];
  reason: string;
};
