# DevTap — Decisión técnica

## Resumen ejecutivo

La stack recomendada para construir DevTap es:

- **Vite** como herramienta de desarrollo y build.
- **React 18 + TypeScript** como base de UI.
- **CSS moderno personalizado** con tokens del manual de identidad v1.2 (tema oscuro «Navy» estilo Mimo por defecto, claro «Cielo» opcional).
- **GSAP 3** (+ Flip, @gsap/react) para microinteracciones y transiciones de UI.
- **three.js** (carga diferida) para partículas, paquetes en la red y fondos de cuadros.
- **Zustand** para estado global.
- **decimal.js** para economía numérica precisa.
- **Capacitor** cuando el prototipo web esté validado y se prepare la versión móvil.
- **WebAudio sintetizado** para los switches (mismo patrón que los juegos de Resoft); Howler.js o samples reales podrán entrar después detrás de `SfxPort`.

Esta decisión prioriza velocidad de iteración, claridad visual y compatibilidad futura con Android/iOS.

---

## Por qué React + TypeScript

DevTap es un juego de interfaz intensiva: HUD, tiendas, paneles, mejoras, barras, modales y menús. React es especialmente fuerte en este tipo de experiencia.

TypeScript es obligatorio porque la economía, progresión, mejoras y prestigio necesitan modelos de datos estrictos. Evitará errores al modificar fórmulas y estados.

## Por qué no empezar con un motor completo como Unity o Godot

Unity o Godot serían válidos para un juego más orientado a escenas, físicas o animación compleja. DevTap, sin embargo, es principalmente:

- UI;
- progresión numérica;
- animaciones ligeras;
- efectos de partículas;
- servicios móviles de ads e IAP.

Una stack web permite prototipar más rápido, reutilizar lógica entre plataformas y mantener una interfaz muy controlada.

## Por qué three.js y no Phaser/PixiJS

> Actualización frontend v1 (nov 2026): se sustituyó PixiJS por three.js para reutilizar el patrón de efectos de los juegos de Resoft (partículas en shader con `Points`, DPR limitado a 1.5, import dinámico). El razonamiento original se conserva abajo como contexto.

Phaser es un framework de juego completo. PixiJS es un motor de renderizado 2D más ligero.

DevTap no necesita inicialmente:

- físicas;
- tilemaps;
- cámaras complejas;
- escenas de mundo abierto;
- colisiones avanzadas.

Por eso PixiJS es suficiente para:

- partículas de código;
- monedas flotantes;
- destellos de crítico;
- efectos de combo;
- transiciones visuales.

La UI principal permanecerá en React/DOM, donde es más fácil lograr accesibilidad, layout responsive y componentes complejos.

## Arquitectura propuesta

La estructura canónica detallada vive en `docs/04_ESTRUCTURA_CARPETAS.md`. Resumen:

```text
src/
├── app/             # composition root: App, main y providers
├── assets/          # audio, imágenes y texturas
├── components/ui/   # componentes visuales reutilizables
├── config/          # env público, feature flags y constantes
├── contracts/       # DTOs, contratos API, RBAC y errores compartidos
├── core/            # dominio puro: economía, progresión, combo y prestigio
├── features/        # componentes y hooks por dominio de producto
├── services/        # persistencia, audio, hápticos, API, ads e IAP
├── store/           # estado global y orquestación con Zustand
└── styles/          # tokens y estilos globales
```

El prototipo ya está organizado físicamente según esta estructura. Las carpetas de servicios, endpoints y mappers pueden permanecer vacías hasta que exista una integración real; no son una invitación a implementar backend prematuramente.

## Regla arquitectónica principal

La lógica del juego debe vivir en `core/` y `store/`, no dentro de componentes visuales.

Los componentes deben:

- leer estado;
- invocar acciones;
- renderizar resultados.

No deben contener fórmulas económicas importantes.

Esto permitirá probar la economía sin depender de la interfaz.

## Estado global

Zustand se usará para:

- monedas;
- Bits;
- XP;
- nivel profesional;
- combo;
- producción pasiva;
- mejoras;
- estado de uptime;
- configuración de audio/hápticos.

`decimal.js` se usará internamente para operaciones de economía. Al persistir datos, los valores decimales se guardarán como strings.

## Persistencia

### Prototipo inicial

En el prototipo web se puede usar `localStorage` mediante una capa adaptadora.

### Versión móvil

En Capacitor se reemplazará la implementación por un servicio basado en plugins nativos.

La interfaz de persistencia debe ser independiente de la tecnología:

```ts
interface SaveService {
  load(): Promise<SaveData | null>;
  save(data: SaveData): Promise<void>;
  clear(): Promise<void>;
}
```

## Plataforma móvil

Capacitor se integrará después de validar el prototipo visual. No conviene bloquear el diseño inicial configurando Android/iOS antes de saber si la interfaz funciona.

Cuando se integre Capacitor se añadirán:

- `@capacitor/haptics` para vibración;
- almacenamiento local apropiado;
- plugin de anuncios recompensados;
- RevenueCat para compras;
- configuración Android/iOS.

## Audio

El audio de switches es parte central de la identidad del juego, pero no se implementará con archivos reales hasta validar la interfaz.

Cuando se implemente:

- hoy se sintetiza con WebAudio (`src/services/audio/webAudioSfx.ts`, perfiles por switch); Howler.js sigue siendo opción para samples reales;
- los samples deberán estar precargados;
- se evitarán solapamientos excesivos;
- se aplicará variación sutil de pitch;
- el jugador podrá controlar volumen o desactivarlo.

## Accesibilidad y configuración

Aunque el juego dependa del feedback sensorial, se incluirán opciones para:

- desactivar vibración;
- reducir partículas;
- reducir screen shake;
- silenciar audio;
- aumentar tamaño de texto;
- evitar dependencia exclusiva del color.

## Seguridad y monetización

En el prototipo no hay seguridad real porque todo es local. Antes de lanzar compras o recompensas reales:

- RevenueCat validará compras;
- los bits no se llamarán Bitcoin para evitar confusión con criptomonedas reales;
- el guardado local no se tratará como confiable;
- se evaluará backend/cloud save;
- se implementará consentimiento publicitario según la región.

## Decisión sobre la moneda premium

La moneda premium se llamará provisionalmente **Bits**, no Bitcoin.

Razones:

1. evita confusión con criptomoneda real;
2. reduce riesgo legal/comercial;
3. sigue siendo coherente con la temática tecnológica;
4. permite controlar mejor su economía ficticia.

## Alcance técnico del primer prototipo

Incluye:

- proyecto Vite + React + TypeScript;
- diseño responsive tipo móvil;
- HUD de recursos;
- terminal de código animada;
- teclado interactivo;
- combo básico;
- XP y progreso de nivel;
- representación visual de futuras vistas.

No incluye todavía:

- Capacitor;
- compras;
- anuncios;
- audio real;
- backend;
- guardado avanzado;
- prestigio funcional;
- minijuego completo de redes.

## Comandos esperados

Desde `C:\Sistemas\DevTap`:

```bash
npm install
npm run dev
npm run build
```

La aplicación de desarrollo se servirá normalmente en `http://localhost:5173`.
