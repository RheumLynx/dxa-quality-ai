# Alcance de la alfa 0.1

Referencia: `source/Proyecto_DXA_QUALITY_AI_Laboratorio_Innovacion_SER.pdf`, versión 1.0, 20/12/2026, 9 páginas. El documento describe una prueba de concepto de visión artificial, no un sistema ya entrenado.

| Requisito del documento                                              | Referencia                    | Entrega actual                                                                                               |
| -------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Capturas de columna lumbar y cadera, por separado                    | §§2.2, 3.1–3.3, pp. 2–3 y 5–6 | Selección de región y fichas diferentes; importación local PNG/JPEG                                          |
| Origen, fabricante, modelo, software, ROI y resolución               | §3.2, p. 5                    | Origen obligatorio, resolución automática, otros datos opcionales                                            |
| Identificación anatómica, posicionamiento, análisis e interferencias | §3.3, pp. 5–6                 | 11 criterios de cadera y 11 de columna transcritos a catálogo versionado                                     |
| Adecuada, defectuosa o no valorable y categoría de relevancia        | §3.3, p. 6                    | Etiquetado manual; estados adicionales «sin revisar» y «no aplicable» para no inventar información           |
| Dos evaluadores independientes, consenso o tercero                   | §3.4, p. 6                    | Código y tipo de lectura exportables; una lectura local por sesión. Gestión ciega y consenso pendientes      |
| Señalización visual del hallazgo                                     | §3.5, p. 6                    | Cajas manuales asociadas a criterios; vista ampliada. Detección, segmentación y mapas de atención pendientes |
| Correcta, incorrecta o no valorable, explicación y revisión          | §2.2, p. 3                    | Dictamen manual explícito e informe; IA no disponible, sin clasificación automática                          |
| Carga de imagen, selección de región y exportación                   | §3.5, p. 6                    | Flujo completo; PDF con captura y marcas; JSON sin píxeles ni rutas locales                                  |
| Separación por paciente y control de duplicados                      | §§3.1 y 3.6, pp. 5–7          | Código agrupador exportado. No se crean conjuntos ni se detectan duplicados todavía                          |
| Sin plataformas externas de IA no autorizadas                        | §5, p. 7                      | Sin llamadas de red para procesar imágenes; cachés locales temporales y exportaciones a petición del usuario |

El detalle de las variables se ha dividido en 22 criterios operativos a partir de las enumeraciones del PDF. No son criterios clínicos ya consensuados. El catálogo no determina si una imagen es correcta ni fuerza su dictamen global. La interfaz permite etiquetar y explicar la valoración profesional.

La ficha JSON puede exportarse en borrador: se declara completa cuando todos los criterios tienen etiqueta, los aplicables tienen relevancia registrada y existe dictamen global. Este estado expresa completitud del formulario, no validez técnica ni calidad del consenso.

## Qué falta para la prueba de concepto científica

1. Consensuar manual de etiquetado, criterios de calidad/relevancia y errores prioritarios (§3.3).
2. Obtener las autorizaciones y organizar las 100–150 exploraciones previstas, con retirada de identificadores y almacenamiento institucional.
3. Implementar usuarios, dos lecturas independientes y ciegas, consenso y trazabilidad. La sesión actual no acredita identidad ni independencia de los evaluadores.
4. Construir un conjunto de referencia, controlar duplicados y separar entrenamiento, ajuste y prueba por paciente.
5. Desarrollar y evaluar reconocimiento anatómico, ROI y clasificación. No se han elegido pesos ni se ha entrenado un modelo.
6. Incorporar resultados reales al adaptador `src/services/inference.ts`, con versión de modelo, abstención y validación de su esquema.
7. Evaluar concordancia y rendimiento por defecto con intervalos de confianza. No existen métricas de rendimiento de esta alfa.

## Límites de la alfa

Una imagen por sesión. Solo PNG/JPEG; hasta 20 MB y 16 MP por límites técnicos de memoria. No importa PDF/DICOM ni realiza OCR, recorte, anonimización automática, normalización de contraste o mediciones físicas. La recodificación PNG no retira texto identificativo visible. La confirmación del usuario no prueba que una imagen esté anonimizada. El agrupador de paciente es un código de investigación; seudonimizar no garantiza anonimato.

El formulario vive en memoria. La importación genera una copia PNG en la caché del dispositivo; al sustituirla o reiniciar se intenta eliminar esa copia. El selector del sistema puede mantener sus propias copias temporales. Los PDF y JSON temporales del módulo de exportación se retiran tras cerrar el flujo de compartir; las copias guardadas por el usuario permanecen en su destino. En web, la descarga queda bajo el control del navegador. La app no mantiene una base de estudios ni un historial y no tiene analítica de uso.

Las dependencias, el servidor de desarrollo de Expo y futuras compilaciones de EAS pueden necesitar Internet. Esto no implica que la app envíe las capturas a esos servicios. No incluir conjuntos de imágenes en el repositorio ni en builds.

Las imágenes y las reglas técnicas requieren revisión humana. No se calculan DMO, T/Z-score, riesgo, diagnóstico, tratamientos, exclusiones vertebrales ni aceptación automática.
