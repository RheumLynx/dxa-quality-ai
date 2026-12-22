import type { ModelResult } from "../domain/types";

// Adaptador explícito, sin llamadas de red y sin clasificación simulada.
// Un modelo real necesitará pesos/versionado, datos de entrenamiento y evaluación independiente.
export function getModelStatus(): ModelResult {
  return {
    status: "unavailable",
    modelVersion: null,
    classification: null,
    findings: [],
    reason:
      "Modelo de IA pendiente de desarrollo y validación. Esta sesión recoge la revisión manual del experto.",
  };
}
