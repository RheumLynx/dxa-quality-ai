# Verificación de la entrega

Fecha: 22 de diciembre de 2026.

| Comprobación                                 | Resultado                                                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| Lectura completa del PDF fuente de 9 páginas | Realizada; catálogo y alcance derivados de §§2.2 y 3.1–3.5                      |
| `npm run typecheck`                          | Correcto, sin errores TypeScript                                                |
| `npm test`                                   | 19 pruebas correctas                                                            |
| `npm run export:web`                         | Correcto; bundle web generado                                                   |
| `npm run export:native`                      | Correcto; bundles de iOS y Android generados                                    |
| Prueba interactiva en navegador              | Realizada con imagen sintética; ventana emergente e impresión del PDF simuladas |
| Prueba en Expo Go en dispositivo físico      | Pendiente                                                                       |
| Compilación y firma iOS / envío a TestFlight | Pendiente                                                                       |
| Modelo entrenado / evaluación científica     | Pendiente; no se han generado predicciones ni métricas de rendimiento           |

Las pruebas incluyen geometría y límites de las marcas, reinicio de etiquetas al cambiar de región, distinción entre IA no disponible e imagen no valorable, ausencia de píxeles y rutas locales en el JSON, validación de códigos, completitud de la ficha y representación segura de comentarios en el informe.

Se utilizó una imagen sintética mínima en las pruebas de generación de informes. No se cargaron capturas clínicas ni se ejecutó entrenamiento. El empaquetado nativo verifica JavaScript y recursos; la interacción con el selector de imágenes, los gestos y la hoja de compartir del móvil deberá comprobarse en Expo Go.

## Recorrido de aceptación en el móvil

1. Abrir la app y comenzar una revisión.
2. Seleccionar una captura PNG/JPEG de prueba o anonimizada autorizada y región cadera/columna.
3. Registrar origen, códigos de estudio/paciente/imagen/evaluador y confirmación de retirada de identificadores.
4. Entrar en la ficha, registrar etiquetas y relevancia, añadir comentario y dibujar una marca.
5. Ampliar la imagen, revisar la posición de la marca y comprobar su asociación con el criterio.
6. Elegir un dictamen global manual y generar el informe.
7. Exportar PDF y JSON; comprobar imagen/marcas en el PDF y códigos/coordenadas en el JSON.
8. Cambiar región y comprobar el reinicio explícito de etiquetas; iniciar otra revisión y confirmar el borrado de la sesión.

Los iconos de aplicación son provisionales de la plantilla de Expo. Sustituirlos antes de una distribución identificada con el producto.
