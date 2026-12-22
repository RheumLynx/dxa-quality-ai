# DXA-QUALITY AI

La referencia funcional principal es `docs/source/Proyecto_DXA_QUALITY_AI_Laboratorio_Innovacion_SER.pdf`, versión 1.0, 20 de diciembre de 2026. Leerla antes de cambiar el alcance. Consultar también `docs/ALCANCE.md`.

Aplicación de investigación para evaluar la calidad técnica visual de capturas DXA de cadera y columna lumbar.

- Expo + React Native + TypeScript. Mantener compatibilidad con Expo Go para iOS y Android y con la vista web.
- Importación y preparación local de PNG/JPEG. Sin servicios externos de IA, telemetría ni subida de imágenes por defecto.
- La alfa registra una revisión manual; no contiene un modelo entrenado. El adaptador de IA debe devolver `unavailable`, clasificación `null` y ninguna detección. Nunca simular resultados como si fueran predicciones reales.
- Mantener independientes etiquetas manuales y resultados de modelo. `not_assessable` describe una imagen/criterio; no sustituye al estado técnico `unavailable`.
- No diagnosticar osteoporosis, recomendar tratamiento, aceptar exploraciones ni excluir vértebras automáticamente.
- Las marcas de esta alfa son cajas manuales con coordenadas normalizadas desde la esquina superior izquierda de la imagen completa. No presentarlas como segmentaciones ni mapas de atención.
- Catálogo basado en §3.3, pendiente de consenso y manual operativo; sin umbrales visuales inventados.
- Mantener los códigos de paciente, estudio, imagen, evaluador y tipo de lectura. El futuro reparto de datos se hará por paciente. La alfa no garantiza evaluación ciega, consenso ni separación de conjuntos.
- Nunca añadir imágenes reales, identificadores, credenciales ni datos de investigación al repositorio.
- Ejecutar `npm run typecheck`, `npm test` y la exportación de las plataformas afectadas después de cambios relevantes.

No publicar ni enviar builds por cuenta del usuario sin instrucciones explícitas.
