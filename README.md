# DXA-QUALITY AI · Alfa 0.1

Prototipo móvil y web para la revisión **manual** de calidad técnica visual de capturas DXA. Implementado a partir de `docs/source/Proyecto_DXA_QUALITY_AI_Laboratorio_Innovacion_SER.pdf` (versión 1.0, 20/12/2026).

Abre `CURSOR_INICIO.md` para trabajar en Cursor, probar con Expo Go y preparar después una compilación para TestFlight.

```sh
npm ci
npm start
```

Incluye carga local PNG/JPEG, selección de cadera o columna, datos técnicos y códigos de investigación, 22 criterios repartidos por región, etiquetas/relevancia/comentarios, cajas manuales con vista ampliada, dictamen de experto y exportación PDF/JSON.

**No incluye un modelo de IA entrenado.** No devuelve predicciones ni acepta exploraciones automáticamente. Consulta `docs/ALCANCE.md` para distinguir el prototipo de interfaz del trabajo científico pendiente.

## Estructura

- `App.tsx`: navegación del flujo Imagen → Revisión → Informe.
- `src/domain`: tipos, catálogo trazable al PDF, validación y geometría normalizada.
- `src/components`: controles y visor con anotaciones manuales.
- `src/services`: importación/preparación local, estado explícito de IA, informes y exportaciones por plataforma.
- `tests`: invariantes de geometría, separación manual/IA y exportación.
- `docs/source`: documento que define el producto. Se conserva solo en local y no se incluye en el repositorio público.
- `.cursor/rules` y `AGENTS.md`: contexto de proyecto para continuar el desarrollo.

## Comprobaciones

```sh
npm run typecheck
npm test
npm run export:web
npm run export:native
```

Las exportaciones verifican el empaquetado JavaScript y los recursos. No equivalen a compilar/firmar un binario iOS ni a probarlo en un dispositivo real. Consulta `docs/VALIDACION.md` para el resultado de esta entrega.

## Formato de anotación

`x`, `y`, `width` y `height` están entre 0 y 1 respecto a la imagen completa, con origen en la esquina superior izquierda. Las cajas conservan `criterion_id`. El JSON no incorpora píxeles, URI, EXIF ni nombre original del archivo; usa `image_code` para vincularlo con la captura conservada institucionalmente. `patient_group_code` permite el futuro reparto por paciente, que aún no está implementado.

Las etiquetas exportadas son una lectura manual local y pueden estar en borrador. No representan consenso experto ni resultados de modelo. No incluir capturas reales en el código ni enviarlas a proveedores no autorizados.
