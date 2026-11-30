---
description: "Arquitectura obligatoria, estructura de carpetas y límites de dependencias para DevTap"
trigger: always_on
---

# Regla 02 — Arquitectura y estructura de carpetas

DevTap se construye como una aplicación modular, testeable y portable. La interfaz puede cambiar rápidamente, pero economía, progresión, contratos y seguridad deben permanecer estables.

La referencia detallada obligatoria es `docs/04_ESTRUCTURA_CARPETAS.md`. Este archivo resume las reglas que todo agente debe aplicar incluso sin abrir ese documento.

## 1. Principio central

La lógica del juego es independiente de React, three.js/GSAP, Capacitor, red y servicios externos.

La UI debe poder reemplazarse sin reescribir fórmulas. Backend, anuncios, compras, almacenamiento o sincronización deben integrarse mediante adaptadores sin contaminar el dominio.

## 2. Estructura canónica del frontend

```text
src/
├── app/             # composition root: App, main, providers
├── assets/          # audio, imágenes y texturas
├── components/ui/   # componentes visuales reutilizables
├── config/          # env público, feature flags, constantes
├── contracts/       # contratos compartidos y transportables
│   ├── api/         # contratos de operaciones API
│   ├── dtos/        # objetos de transferencia por dominio
│   ├── rbac/        # roles, permisos y políticas compartidas
│   └── errors/      # errores y códigos transportables
├── core/            # dominio puro del juego
├── features/        # módulos por dominio de producto
├── services/        # adaptadores externos y endpoints cliente
├── store/           # estado global y orquestación
└── styles/          # tokens y estilos globales
```

No crees carpetas paralelas como `helpers/`, `misc/`, `utils-globales/` o `services2/` sin documentar la decisión.

## 3. Alojamiento obligatorio

| Tipo | Ubicación |
|---|---|
| Componente UI reutilizable | `src/components/ui/` |
| Componente de dominio | `src/features/<dominio>/components/` |
| Hook de dominio | `src/features/<dominio>/hooks/` |
| Regla de juego pura | `src/core/<dominio>/` |
| Estado/orquestación | `src/store/` |
| DTO | `src/contracts/dtos/<dominio>/` |
| Contrato API | `src/contracts/api/` |
| Roles/permisos RBAC | `src/contracts/rbac/` |
| Endpoint cliente | `src/services/api/endpoints/` |
| Mapper DTO ↔ dominio | `src/services/api/mappers/` |
| Persistencia | `src/services/persistence/` |
| Audio | `src/services/audio/` |
| Hápticos | `src/services/haptics/` |
| Configuración pública | `src/config/` |
| Pruebas E2E | `tests/e2e/` |

## 4. Definiciones críticas

### DTO

Un DTO solo representa datos transportables. No tiene métodos ni reglas de negocio. Los decimales se transportan como `string` y las fechas como strings ISO.

### Contrato

Un contrato define operaciones, requests, responses, errores y compatibilidad. No ejecuta red ni implementa endpoints.

### RBAC

RBAC define roles, permisos y políticas. El frontend puede usarlo para visibilidad, pero nunca como seguridad real. Cuando exista backend, la autorización obligatoria vive ahí.

### Endpoint

Endpoint cliente y endpoint servidor son responsabilidades distintas:

- cliente: `src/services/api/endpoints/<dominio>.endpoints.ts`;
- servidor futuro: `server/src/modules/<dominio>/<dominio>.routes.ts`.

No crees un archivo monolítico `api.ts`.

### Core

`core/` contiene economía, progresión, combo, uptime, recompensas, offline progress y prestigio. Es dominio puro.

### Config

`src/config/env.ts` es el único archivo frontend autorizado a leer `import.meta.env`.

## 5. Dirección de dependencias

Permitido:

```text
app → features
features → components/ui
features → store
store → core
store → services
services → contracts
services → config
```

Prohibido:

```text
core → components
core → services
core → contracts/api
contracts → services
contracts → React
config → features
```

`core/` solo usa TypeScript y librerías de dominio como `decimal.js`.

## 6. Core puro y determinismo

Las funciones de core deben ser puras siempre que sea posible.

- la aleatoriedad se inyecta;
- el tiempo se inyecta;
- no se accede directamente a `Date.now()`, `Math.random()`, `localStorage` o `navigator` dentro de reglas puras;
- las fórmulas se prueban sin renderizar React.

## 7. Store y servicios

Zustand orquesta estado y acciones, pero no duplica fórmulas complejas del core.

Todo recurso externo se representa mediante interfaces pequeñas:

- persistencia;
- audio;
- hápticos;
- anuncios;
- compras;
- analítica;
- red.

Las implementaciones web, Capacitor y mock deben ser intercambiables.

## 8. UI y renderizado

React/DOM se usa para HUD, paneles, tiendas, navegación, formularios y accesibilidad.

three.js (carga diferida, en `features/fx`) se reserva para efectos intensivos: partículas, paquetes de red, destellos y fondos animados. GSAP cubre microinteracciones de DOM. No uses three.js para formularios o layout que DOM puede resolver mejor. Toda animación respeta `prefers-reduced-motion` y el ajuste «Movimiento reducido».

Los componentes no deben contener fórmulas de economía ni acceder directamente a APIs nativas o almacenamiento.

## 9. Persistencia

Todo guardado debe usar un envelope versionado:

```ts
interface SaveEnvelope<T> {
  version: number;
  savedAt: string;
  data: T;
}
```

Los `Decimal` se serializan como strings. Los datos cargados deben validarse y migrarse explícitamente.

## 10. Backend futuro

Cuando exista backend, usa módulos por dominio:

```text
server/src/modules/<dominio>/
├── <dominio>.routes.ts
├── <dominio>.controller.ts
├── <dominio>.service.ts
├── <dominio>.repository.ts
└── <dominio>.schemas.ts
```

El enforcement RBAC futuro vive en `server/src/rbac/`.

No implementes backend ni monorepo antes de necesitarlos. Cuando compartir contratos sea una necesidad real, se evaluará migración a:

```text
apps/web
apps/api
packages/game-core
packages/contracts
```

## 11. Estado actual del prototipo

El prototipo ya está organizado físicamente en `src/app/`, `src/features/` y `src/core/<dominio>/`. Las carpetas de servicios, endpoints y mappers pueden existir vacías como reserva estructural, pero no implementes integraciones reales antes de necesitarlas.

Si aparece una ubicación heredada fuera de la estructura canónica, migra esa zona al modificarla en lugar de expandir el patrón incorrecto.

## 12. Errores

Clasifica errores por capa:

- dominio: regla inválida;
- servicio: red, almacenamiento, compras o anuncios;
- UI: acción imposible o entrada inválida.

No propagues errores técnicos crudos hasta la interfaz.

## 13. Checklist arquitectónico

Antes de finalizar, responde:

- ¿el archivo está en la carpeta canónica correcta?
- ¿el core sigue independiente de UI y servicios?
- ¿DTO, contrato, RBAC y endpoint no están mezclados?
- ¿la lógica puede probarse sin React?
- ¿la integración externa está detrás de una interfaz?
- ¿la persistencia está versionada?
- ¿se evitó una abstracción o backend prematuro?
