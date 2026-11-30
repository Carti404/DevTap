# DevTap — Frontend v1

Primera versión del frontend móvil (UI, animación, sonido y andamiaje de estado). La lógica definitiva del juego la escribe el ingeniero; aquí solo hay una lógica inicial («starter») detrás de una interfaz para poder jugar y probar la UI.

## Dirección visual

- **Base:** manual de identidad v1.2 (`identidad/`), sin mascota.
- **Tema dominante:** «Navy», al estilo Mimo: índigo profundo (#0F1226), degradados azul → violeta, luces diagonales, tarjetas oscuras redondeadas con borde sutil, editor de código con colores de sintaxis, botones píldora y acentos lila/rosa pastel. Azules y amarillo DevTap como anclas.
- **Layout:** limpio, estilo sudoku: barra superior simple (nivel/atrás · título + píldoras de saldo · engranaje), control segmentado tipo píldora, botones redondos de acción a los lados, mucho espacio en blanco.
- **Login / Registro / Ajustes:** estilo Colorma con paleta DevTap: fondo oscuro, cuadros en degradado en las esquinas y partículas (three.js), wordmark fino espaciado con ornamento, botón primario en flecha y menú de ítems oscuros en ángulo con iconos de trazo, más mosaicos bloqueados arriba a la derecha.
- **Tema claro «Cielo»:** se puede elegir en Ajustes → General → Tema y en Personalizar → Temas.

## Qué había y qué se hizo

| Existía en `develop` | Decisión |
|---|---|
| `android/`, `capacitor.config.ts`, `contracts/`, `.devin/rules`, docs 01–04, `.env.example` | Se conservan |
| `src/core` (economía, progresión, formato) | Se conserva y se amplía (catálogos, `formatPrice/Duration/Short`) |
| `src/config/env.ts` | Se conserva (único lector de `import.meta.env`) |
| `src/features/*` del prototipo (Keyboard, Terminal, Hud, ShopPreview, ProgressPanel, NetworkPreview) | Se eliminan; se reescriben por feature |
| `src/styles/*` «cozy» y `App.tsx` | Se eliminan; se reemplazan por tokens del manual + capa Mimo |
| Dependencias phaser, pixi.js, howler, tailwind | Se eliminan (sin uso; three.js/GSAP/WebAudio las sustituyen) |

## Stack

React 18 + Vite 5 + TypeScript 5.6 · Zustand 5 · decimal.js · Capacitor 8 (haptics, preferences) · **GSAP 3.15** (Flip, @gsap/react) · **three.js 0.187** (import dinámico, chunk aparte) · WebAudio sintetizado · Vitest · Playwright · ESLint 9 + typescript-eslint.

Patrones de Resoft reutilizados (sin modificar ese repo): `ensureGsap`, `reducedMotion`, pop/shake/enterStagger/dialogIn, texto flotante, píldora con Flip, SFX sintetizados por perfil, partículas en shader con DPR ≤ 1.5.

## Estructura

```
src/app/            App, ScreenOutlet, hooks (bucle de juego 250 ms, ruta inicial)
src/components/ui   Botones, IconButton, LineIcon, SegmentedControl, ProgressBar…
src/components/motion  Utilidades GSAP compartidas
src/core/           Lógica pura y catálogos (sin React)
src/features/       hud, navigation, terminal, keyboard, network, upgrades, shop,
                    customize, achievements, home, fx, auth, settings
src/services/       audio, haptics, persistence, monetization, auth (puertos + implementaciones)
src/store/          gameStore, uiStore, settingsStore, authStore, gameEvents, logic/
src/styles/         tokens, base, chrome, pantallas, dark-screens (Colorma), mimo (tema)
```

Rutas hash: `#/home`, `#/red`, `#/mejoras`, `#/tienda`, `#/personalizar`, `#/logros`, `#/modal`, `#/login`, `#/registro`, `#/ajustes`. Con `?demo` (solo fuera de producción) se carga un estado de ejemplo.

## Puntos de enganche para la lógica

1. **`src/store/logic/gameLogic.ts`**: interfaz `GameLogic` (tap, tick, buyUpgrade, buyNode, openPack, equipKey y selectores). Implemente la suya y regístrela en **`src/store/logic/index.ts`** (`activeLogic`). El store solo aplica `patch` y emite `events`; tiempo y azar llegan inyectados (`LogicContext`).
2. **`src/store/gameEvents.ts`**: bus de eventos (`tap`, `comboUp`, compras, sobres…). Sonido, vibración, partículas y toasts se suscriben en `features/fx/hooks/useGameFx.ts`; la lógica no conoce los efectos.
3. **`src/store/monetizationActions.ts`** + `src/services/monetization`: anuncios recompensados y compras (hoy implementaciones nulas).
4. **`src/store/authStore.ts`** + `src/services/auth` (`AuthPort`, `stubAuth`): cambie el stub por el cliente real. Solo se guarda tipo de sesión y nombre visible.
5. **`features/achievements/hooks/useAchievementProgress.ts`** (`METRICS`): cómo se mide cada logro.
6. **Botón de boost** en `features/home/components/HomeScreen.tsx` (GDD §5.9).
7. **`services/persistence/settings.repository.ts`**: ajustes con envelope versionado; el guardado de partida debe seguir el mismo patrón.

## Calidad

- `npm run typecheck`, `npm run lint`, `npm run check:lines` (máx. 300 líneas), `npm run test`, `npm run build`.
- `npm run test:e2e` captura todas las pantallas en ambos temas a 390×844 y escritorio, y falla si hay errores de consola. Variables: `SHOTS_DIR` (carpeta de capturas) y `PW_CHROMIUM` (Chromium ya instalado).
- Accesibilidad: `prefers-reduced-motion` y el ajuste «Movimiento» desactivan GSAP/three; sonido y vibración se pueden apagar; los objetivos táctiles miden al menos 44 px.

## Sugerencias para backend

- Autenticación con tokens de corta duración y refresh en almacenamiento seguro nativo (Capacitor Secure Storage), nunca en `localStorage`.
- Validación de compras (Play/App Store) y de recompensas de anuncios en servidor; el cliente solo pide y muestra.
- Guardado en la nube con el mismo `SaveEnvelope` versionado y resolución de conflictos por `savedAt` + versión.
- Cálculo de progreso offline acotado y verificado en servidor para evitar manipulación del reloj.
- Endpoints separados por dominio (`auth`, `save`, `shop`, `leaderboard`) según la regla 02, con límites de tasa.
- Telemetría mínima y anónima de embudo (primer tap, primera compra, retención) con consentimiento.

## Mejoras futuras

- Samples reales de switches (Howler o WebAudio con buffers) detrás de `SfxPort`.
- Más idiomas (i18n) y selector real en Ajustes.
- Reto diario, ranking y minijuego (hoy mosaicos bloqueados).
- Pantalla de prestigio y árbol de carrera completo del GDD.
- Code-splitting por pantalla si el bundle crece; precarga de three.js tras el primer tap.
- Pruebas visuales con umbral de diferencia de píxeles.
