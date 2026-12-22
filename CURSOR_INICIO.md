# Empezar en Cursor

Descomprime el proyecto y abre **la carpeta DXAQualityAI**, la que contiene `package.json`, con File → Open Folder en Cursor. Instala Node.js LTS si aún no lo tienes; esta base de Expo SDK 58 requiere Node 22.13 o superior dentro de una versión LTS compatible.

Pega este mensaje en el panel Agent de Cursor:

```text
Vamos a trabajar sobre DXA-QUALITY AI. Lee primero AGENTS.md, docs/ALCANCE.md y el PDF de docs/source. Ese PDF define el producto.

El proyecto Expo + React Native + TypeScript ya está creado. Revisa la implementación existente; no la sustituyas por otra aplicación ni regeneres el proyecto desde cero.

Instala las dependencias con npm ci. Ejecuta npm run typecheck y npm test, y arranca npm start para probarlo con Expo Go. Comprueba también npm run web.

La primera tarea es verificar el flujo de importación de una captura DXA, selección de cadera/columna, ficha de revisión manual, cajas normalizadas e informe PDF/JSON. Utiliza solo imágenes sintéticas o capturas anonimizadas autorizadas.

Esta alfa no tiene un modelo entrenado. Mantén ese estado explícito; no inventes detecciones, porcentajes de confianza ni clasificación automática. Las etiquetas y las marcas actuales pertenecen al experto. No añadas un servicio externo de IA ni subas imágenes.

Devuélveme los resultados de la verificación y los errores concretos, si los hay. No publiques ni envíes builds.
```

También puedes usar la terminal integrada de Cursor:

```sh
npm ci
npm run typecheck
npm test
npm start
```

En el móvil, instala Expo Go compatible con SDK 58 y conecta el móvil y el ordenador a la misma Wi-Fi. Abre el QR que aparece en la terminal. En iPhone, la documentación actual de Expo exige iniciar sesión en Expo CLI y Expo Go con la misma cuenta: `npx expo login`. En Android puedes abrir el proyecto desde Expo Go.

Si Expo Go informa de una incompatibilidad de SDK, contrasta la versión instalada de Expo Go antes de actualizar dependencias; no mezcles versiones de React Native, React y Expo manualmente.

Para probar en el navegador:

```sh
npm run web
```

## Después: TestFlight

TestFlight distribuye una compilación iOS. Expo Go abre la app durante el desarrollo. Puedes desarrollar esta misma base en Cursor y después generar su build iOS.

Se necesita cuenta de Expo, suscripción activa a Apple Developer y una ficha en App Store Connect. Antes de compilar define un `bundleIdentifier` propio en `app.json`, configura el proyecto EAS y revisa nombre, iconos provisionales y permisos. `eas.json` incluye un perfil `production` con `distribution: store`; no contiene cuentas ni credenciales.

Cuando decidas hacer esa fase, en tu equipo:

```sh
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios --profile production
```

Las pruebas con evaluadores externos pueden requerir Beta App Review. La base no ha sido compilada, firmada ni enviada a Apple. Antes de uso asistencial siguen siendo necesarios los pasos científicos e institucionales del PDF.

Documentación oficial consultada el 22/12/2026:

- https://docs.expo.dev/get-started/start-developing/
- https://docs.expo.dev/submit/testflight/
- https://docs.expo.dev/versions/latest/sdk/imagepicker/
- https://docs.expo.dev/versions/latest/sdk/imagemanipulator/
