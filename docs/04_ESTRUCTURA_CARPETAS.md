# DevTap — Estructura de carpetas y alojamiento de archivos

## Propósito

Este documento define dónde debe vivir cada tipo de archivo en DevTap. La meta es que cualquier agente o desarrollador pueda ubicar correctamente DTOs, contratos, RBAC, endpoints, core, configuración, servicios, componentes y pruebas sin improvisar nuevas carpetas.

La estructura está diseñada en dos fases:

1. **Fase actual:** frontend web/mobile-first como aplicación única.
2. **Fase futura:** backend, sincronización, compras validadas, administración y posible migración a monorepo.

No se implementará la fase futura antes de necesitarla, pero sus ubicaciones ya quedan definidas para evitar decisiones inconsistentes.

---

# 1. Definiciones obligatorias

## DTO

Un **DTO** es un objeto de transferencia de datos. Representa información que cruza una frontera: API, persistencia, evento o integración externa.

Reglas:

- contiene solo forma de datos;
- no contiene métodos ni reglas de negocio;
- usa tipos transportables: `string`, `number`, `boolean`, arrays, objetos simples;
- los decimales se transportan como `string`;
- las fechas se transportan como strings ISO 8601;
- no expone objetos internos como `Decimal` o instancias de clases.

Ubicación frontend actual:

```text
src/contracts/dtos/
```

## Contrato

Un **contrato** define la comunicación entre cliente y servidor: operaciones, requests, responses, errores y versionado.

Reglas:

- no implementa llamadas HTTP;
- no contiene lógica de negocio;
- no depende de React ni del backend;
- puede referenciar DTOs;
- debe tener una versión o convención de compatibilidad.

Ubicación frontend actual:

```text
src/contracts/api/
```

## RBAC

**RBAC** significa Role-Based Access Control. Define roles, permisos y políticas de autorización.

Reglas:

- el frontend puede usar permisos para mostrar u ocultar UI;
- el backend es la única autoridad real de autorización;
- ocultar algo en UI nunca cuenta como seguridad;
- roles y permisos compartidos se definen como contratos;
- guards y enforcement viven en backend cuando exista.

Ubicación compartida/frontend actual:

```text
src/contracts/rbac/
```

Ubicación de enforcement futura:

```text
server/src/rbac/
```

## Endpoint

Un endpoint es una operación de red concreta. Debe separarse en dos conceptos:

1. **Endpoint cliente:** función que invoca la API desde frontend.
2. **Endpoint servidor:** ruta/controlador que recibe y responde la operación.

Reglas:

- los endpoints se agrupan por dominio;
- no existe un `api.ts` monolítico;
- los endpoints cliente no contienen reglas de negocio;
- los endpoints servidor son adaptadores HTTP y delegan casos de uso;
- request/response deben venir de contratos y DTOs.

Ubicación cliente:

```text
src/services/api/endpoints/
```

Ubicación futura servidor:

```text
server/src/modules/<dominio>/<dominio>.routes.ts
```

## Core

El **core** es el dominio puro del juego. Contiene reglas y cálculos independientes de UI, red, plataforma o servicios externos.

Incluye:

- economía;
- progresión;
- combo;
- prestigio;
- uptime;
- recompensas;
- generadores;
- offline progress.

Ubicación:

```text
src/core/
```

## Config

La configuración centraliza valores públicos, feature flags y validación de variables de entorno.

Reglas:

- solo `src/config/env.ts` lee `import.meta.env`;
- secretos nunca van en frontend;
- backend futuro tendrá su propia configuración validada;
- configuración de juego estática no es lo mismo que variables de entorno.

Ubicación:

```text
src/config/
```

---

# 2. Estructura canónica del frontend

Esta es la estructura objetivo del frontend durante la fase de aplicación única:

```text
src/
├── app/
│   ├── App.tsx
│   ├── main.tsx
│   └── providers.tsx
├── assets/
│   ├── audio/
│   ├── images/
│   └── textures/
├── components/
│   └── ui/
│       ├── Button.tsx
│       ├── Card.tsx
│       ├── ProgressBar.tsx
│       └── Modal.tsx
├── config/
│   ├── env.ts
│   ├── env.schema.ts
│   ├── feature-flags.ts
│   └── game-constants.ts
├── contracts/
│   ├── api/
│   │   ├── career.contract.ts
│   │   ├── economy.contract.ts
│   │   ├── prestige.contract.ts
│   │   └── monetization.contract.ts
│   ├── dtos/
│   │   ├── career/
│   │   ├── economy/
│   │   ├── player/
│   │   ├── prestige/
│   │   └── monetization/
│   ├── rbac/
│   │   ├── roles.ts
│   │   ├── permissions.ts
│   │   └── policies.ts
│   └── errors/
│       ├── error-codes.ts
│       └── api-error.ts
├── core/
│   ├── economy/
│   │   ├── economy.ts
│   │   ├── economy.types.ts
│   │   └── economy.test.ts
│   ├── progression/
│   ├── combo/
│   ├── network/
│   ├── prestige/
│   └── shared/
│       ├── decimal.ts
│       ├── format.ts
│       └── result.ts
├── features/
│   ├── keyboard/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── types.ts
│   ├── terminal/
│   ├── career/
│   ├── network/
│   ├── upgrades/
│   ├── shop/
│   ├── prestige/
│   └── settings/
├── services/
│   ├── api/
│   │   ├── client.ts
│   │   ├── endpoints/
│   │   │   ├── career.endpoints.ts
│   │   │   ├── economy.endpoints.ts
│   │   │   └── prestige.endpoints.ts
│   │   └── mappers/
│   │       ├── career.mapper.ts
│   │       └── economy.mapper.ts
│   ├── persistence/
│   ├── audio/
│   ├── haptics/
│   ├── ads/
│   ├── iap/
│   └── analytics/
├── store/
│   ├── gameStore.ts
│   ├── slices/
│   └── selectors/
├── styles/
│   ├── tokens.css
│   └── global.css
└── vite-env.d.ts
```

---

# 3. Reglas de alojamiento por tipo de archivo

| Tipo de archivo | Ubicación obligatoria | Ejemplo |
|---|---|---|
| Componente visual reutilizable | `src/components/ui/` | `Button.tsx` |
| Componente de dominio | `src/features/<dominio>/components/` | `Keyboard.tsx` |
| Hook de dominio | `src/features/<dominio>/hooks/` | `useComboTimer.ts` |
| Hook compartido | `src/app/hooks/` o carpeta compartida explícita | `useInterval.ts` |
| Regla de juego pura | `src/core/<dominio>/` | `economy.ts` |
| Estado global/orquestación | `src/store/` | `gameStore.ts` |
| DTO | `src/contracts/dtos/<dominio>/` | `player-progress.dto.ts` |
| Contrato API | `src/contracts/api/` | `career.contract.ts` |
| Rol RBAC | `src/contracts/rbac/roles.ts` | `PlayerRole` |
| Permiso RBAC | `src/contracts/rbac/permissions.ts` | `EconomyPermission` |
| Endpoint cliente | `src/services/api/endpoints/` | `career.endpoints.ts` |
| Mapper DTO ↔ dominio | `src/services/api/mappers/` | `career.mapper.ts` |
| Servicio de persistencia | `src/services/persistence/` | `local-save.service.ts` |
| Servicio de audio | `src/services/audio/` | `howler-audio.service.ts` |
| Servicio de hápticos | `src/services/haptics/` | `capacitor-haptics.service.ts` |
| Configuración pública | `src/config/` | `env.ts` |
| Tokens visuales | `src/styles/` | `tokens.css` |
| Prueba unitaria | junto al archivo o carpeta del dominio | `economy.test.ts` |
| Prueba E2E | `tests/e2e/` | `first-session.spec.ts` |

---

# 4. Convenciones de nombres

## Contratos y DTOs

```text
<dominio>.contract.ts
<dominio>.dto.ts
<dominio>.mapper.ts
```

Ejemplos:

```text
career.contract.ts
player-progress.dto.ts
economy.mapper.ts
```

## Endpoints cliente

```text
<dominio>.endpoints.ts
```

Ejemplos:

```text
career.endpoints.ts
economy.endpoints.ts
prestige.endpoints.ts
```

## Servicios

```text
<tecnologia-o-proposito>-<dominio>.service.ts
```

Ejemplos:

```text
local-save.service.ts
capacitor-haptics.service.ts
howler-audio.service.ts
revenuecat-iap.service.ts
```

## Core

Los archivos de core deben usar nombres de dominio, no nombres genéricos:

```text
tap-income.ts
combo-multiplier.ts
offline-income.ts
prestige-multiplier.ts
```

Evita `utils.ts`, `helpers.ts` o `misc.ts` como depósito de funciones sin dominio.

---

# 5. Contratos: diseño interno

Ejemplo conceptual de organización:

```text
src/contracts/
├── api/
│   ├── career.contract.ts
│   └── economy.contract.ts
├── dtos/
│   ├── player/
│   │   ├── player-progress.dto.ts
│   │   └── player-wallet.dto.ts
│   └── career/
│       └── career-state.dto.ts
├── rbac/
│   ├── roles.ts
│   ├── permissions.ts
│   └── policies.ts
└── errors/
    ├── error-codes.ts
    └── api-error.ts
```

## Ejemplo conceptual de DTO

```ts
export interface PlayerWalletDto {
  coins: string;
  bits: string;
  updatedAt: string;
}
```

Observa que:

- `coins` y `bits` son strings porque representan decimales exactos;
- `updatedAt` es string ISO;
- no hay funciones ni reglas de juego.

## Ejemplo conceptual de contrato

```ts
import type { PlayerWalletDto } from '../dtos/player/player-wallet.dto';

export interface GetPlayerWalletResponse {
  wallet: PlayerWalletDto;
}

export interface CareerContract {
  getWallet: {
    response: GetPlayerWalletResponse;
  };
}
```

Este contrato no ejecuta red. Solo describe forma.

---

# 6. RBAC: responsabilidades

## Lo que sí vive en contratos

```text
src/contracts/rbac/
```

Debe contener definiciones compartidas:

- roles;
- permisos;
- tipos de sujeto;
- catálogo de acciones;
- políticas serializables si aplica.

Ejemplos de roles futuros:

- `player`
- `admin`
- `support`
- `analyst`
- `service`

Ejemplos de permisos futuros:

- `player:read`
- `player:write`
- `economy:read`
- `economy:adjust`
- `shop:manage`
- `analytics:read`

## Lo que no vive en frontend

La autorización real no puede depender del cliente. Cuando exista backend:

- backend valida token/sesión;
- backend resuelve roles;
- backend evalúa permisos;
- backend rechaza operaciones prohibidas;
- frontend solo adapta visibilidad y experiencia.

## Enforcement futuro

```text
server/src/rbac/
├── guards.ts
├── policies.ts
└── role-resolver.ts
```

---

# 7. Endpoints cliente

La capa cliente de endpoints debe tener esta forma:

```text
src/services/api/
├── client.ts
├── endpoints/
│   ├── career.endpoints.ts
│   ├── economy.endpoints.ts
│   └── prestige.endpoints.ts
└── mappers/
    ├── career.mapper.ts
    └── economy.mapper.ts
```

## Responsabilidades

`client.ts`:

- base URL;
- headers;
- timeout;
- manejo base de errores;
- interceptores si fueran necesarios.

`<dominio>.endpoints.ts`:

- construye rutas;
- ejecuta requests;
- valida response mínimamente;
- retorna DTO o resultado tipado.

`<dominio>.mapper.ts`:

- transforma DTO a modelo de aplicación;
- transforma strings decimales a `Decimal`;
- transforma strings ISO a fechas si aplica;
- evita que componentes conozcan formatos de transporte.

---

# 8. Backend futuro

Cuando DevTap necesite backend, la estructura inicial debe ser modular por dominio:

```text
server/
├── src/
│   ├── config/
│   │   ├── env.ts
│   │   └── env.schema.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   └── auth.schemas.ts
│   │   ├── player/
│   │   ├── economy/
│   │   ├── prestige/
│   │   └── monetization/
│   ├── rbac/
│   │   ├── guards.ts
│   │   ├── policies.ts
│   │   └── role-resolver.ts
│   ├── infrastructure/
│   │   ├── database/
│   │   ├── http/
│   │   ├── logging/
│   │   └── security/
│   ├── shared/
│   └── main.ts
└── tests/
```

## Separación dentro de cada módulo

- `routes`: define rutas/endpoints HTTP;
- `controller`: adapta request/response;
- `service`: caso de uso o lógica de aplicación;
- `repository`: acceso a persistencia;
- `schemas`: validación de entrada/salida;
- `types`: tipos locales del módulo.

No mezclar estas responsabilidades en un solo archivo salvo prototipo extremadamente pequeño, y aun así debe refactorizarse al crecer.

---

# 9. Migración futura a monorepo

Cuando backend y frontend compartan contratos reales, los contratos no deben duplicarse manualmente. En ese momento se evaluará esta estructura:

```text
DevTap/
├── apps/
│   ├── web/
│   └── api/
├── packages/
│   ├── game-core/
│   ├── contracts/
│   │   ├── api/
│   │   ├── dtos/
│   │   ├── rbac/
│   │   └── errors/
│   └── config/
└── tests/
```

Reglas:

- no migrar a monorepo antes de necesitar compartir código real;
- cuando se migre, `packages/contracts` será la fuente única de DTOs, contratos y RBAC compartido;
- `packages/game-core` será la fuente única de reglas matemáticas del juego;
- el backend podrá usar el mismo core para simulaciones o validación anti-fraude.

---

# 10. Estado actual y transición

El prototipo ya fue organizado físicamente en la estructura canónica:

```text
src/app/
src/features/<dominio>/components/
src/core/<dominio>/
src/config/
src/contracts/
src/services/
```

Las carpetas de endpoints, mappers y servicios externos pueden permanecer vacías durante el prototipo. Son reservas estructurales, no una instrucción para implementar backend o integraciones prematuras.

Si aparece una ubicación heredada fuera de la estructura canónica, debe migrarse al modificarla. Ningún archivo nuevo debe colocarse fuera de la ubicación definida en este documento.

---

# 11. Reglas de dependencia entre carpetas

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

Los mappers sí pueden conectar contratos y dominio porque esa es su responsabilidad.

---

# 12. Checklist antes de crear un archivo

Antes de crear un archivo, el agente debe responder:

1. ¿Es UI reutilizable o UI de dominio?
2. ¿Es regla de negocio pura?
3. ¿Es orquestación de estado?
4. ¿Es integración externa?
5. ¿Es configuración?
6. ¿Es DTO, contrato o RBAC?
7. ¿Es endpoint cliente o endpoint servidor?
8. ¿Es prueba unitaria, integración o E2E?

Si no puede clasificarlo, debe revisar este documento antes de crear una carpeta nueva.

## Regla final

Ningún agente debe inventar ubicaciones paralelas como `helpers/`, `misc/`, `common-api/`, `types-globales/` o `services2/` sin documentar y justificar la decisión en este archivo.
