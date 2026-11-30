---
description: "Delimitaciones de tamaño, SOLID, reutilización UI, endpoints, entorno y código limpio"
trigger: always_on
---

# Regla 03 — Delimitaciones y código limpio

Estas delimitaciones existen para que cualquier agente pueda modificar DevTap sin degradar la mantenibilidad.

## 1. Límite de tamaño de archivos

- Ningún archivo de código fuente debe superar **300 líneas**.
- Al acercarse a 250 líneas, evalúa dividirlo antes de seguir agregando código.
- Este límite aplica a `.ts`, `.tsx`, `.css` y archivos de prueba escritos manualmente.
- Archivos generados, lockfiles, assets y documentación quedan excluidos, pero no deben usarse como excusa para ocultar complejidad.
- Si un archivo supera el límite y vas a modificarlo, refactoriza la parte afectada en lugar de aumentar el problema.

## 2. Funciones y componentes

- Prefiere funciones menores a 50 líneas.
- Una función debe hacer una sola cosa y tener un nombre que la describa.
- Un componente React debe representar una responsabilidad visual clara.
- Extrae subcomponentes cuando una sección tenga lógica visual independiente.
- Extrae hooks cuando haya sincronización, temporizadores o lógica de efectos reutilizable.
- No escondas lógica compleja dentro de JSX.

## 3. Principios SOLID aplicados a TypeScript

### S — Single Responsibility

Cada módulo tiene una razón principal para cambiar.

Incorrecto: un componente que renderiza, calcula economía, guarda datos y llama anuncios.

Correcto: componente visual + acción de store + fórmula en core + servicio externo.

### O — Open/Closed

Las reglas deben poder extenderse sin reescribir el núcleo.

Ejemplo: agregar una nueva mejora debe implicar añadir configuración/datos, no modificar todas las fórmulas.

### L — Liskov Substitution

Las implementaciones de una interfaz deben ser intercambiables.

`WebSaveService`, `CapacitorSaveService` y `MockSaveService` deben cumplir el mismo contrato.

### I — Interface Segregation

Las interfaces deben ser pequeñas. No crees un servicio gigante que mezcle audio, anuncios, compras, guardado y hápticos.

### D — Dependency Inversion

Las capas altas dependen de abstracciones, no de implementaciones concretas.

La UI y el store no deben conocer detalles de Capacitor, RevenueCat o AdMob.

## 4. Reutilización de UI

Antes de crear un componente nuevo:

1. busca un componente existente equivalente;
2. evalúa extenderlo mediante props;
3. extrae una variante solo si la responsabilidad visual cambia.

Elementos candidatos a reutilización:

- `Card`
- `Button`
- `ProgressBar`
- `ResourceChip`
- `Modal`
- `Tabs`
- `Badge`
- `EmptyState`
- `StatTile`

Reglas:

- no copies bloques enteros de JSX entre pantallas;
- no dupliques estilos si puede existir una clase o token compartido;
- las variantes deben ser explícitas, no booleanas ambiguas;
- usa nombres como `variant="primary"` o `size="sm"` en lugar de props como `isBlueAndLarge`.

## 5. Diseño de tokens y estilos

- Los colores, bordes, sombras y radios principales deben salir de tokens CSS.
- No introduzcas valores de color aislados si ya existe un token.
- No uses estilos inline salvo valores dinámicos inevitables, como posiciones o porcentajes.
- Mantén la estética cozy: bordes pronunciados, contornos café, sombras físicas y formas redondeadas.
- Evita dependencias visuales innecesarias si CSS moderno puede resolver el caso.

## 6. Endpoints por dominio/responsabilidad

Cuando exista backend o API externa, no crees un archivo monolítico `api.ts` con todos los endpoints.

Usa archivos por dominio:

```text
src/services/api/
├── client.ts
├── endpoints/
│   ├── career.endpoints.ts
│   ├── economy.endpoints.ts
│   ├── prestige.endpoints.ts
│   ├── shop.endpoints.ts
│   └── monetization.endpoints.ts
└── mappers/
```

Reglas:

- `client.ts` centraliza configuración HTTP, headers y manejo base de errores;
- cada archivo de endpoints contiene solo operaciones de su dominio;
- los endpoints no contienen reglas de negocio;
- los tipos de request/response se definen en `src/contracts/`, no dentro del endpoint;
- los mappers de DTO a dominio viven en `src/services/api/mappers/`;
- no uses `any` para respuestas de API.

## 7. Archivo central de variables de entorno

Debe existir un único punto de acceso:

```text
src/config/env.ts
```

Reglas obligatorias:

- solo `env.ts` puede leer `import.meta.env`;
- el resto de la aplicación importa valores desde `env.ts`;
- valida tipo, valores permitidos y presencia según el entorno;
- nunca expongas secretos en variables frontend;
- documenta variables públicas en `.env.example` sin valores reales.

Ejemplo conceptual:

```ts
export const env = {
  appEnv: import.meta.env.VITE_APP_ENV ?? 'development',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
} as const;
```

Si la validación crece, separa `envSchema.ts` o `validateEnv.ts` para no inflar el archivo.

## 8. Nombrado

- Componentes: `PascalCase`.
- Funciones y variables: `camelCase`.
- Constantes de configuración: `SCREAMING_SNAKE_CASE` cuando sean valores globales inmutables.
- Tipos e interfaces: `PascalCase`.
- Archivos de componentes: `PascalCase.tsx`.
- Archivos de lógica: `camelCase.ts` o `kebab-case.ts`, siguiendo el patrón existente del módulo.
- Nombres booleanos con prefijos claros: `is`, `has`, `can`, `should`.

No uses nombres genéricos como `data`, `item`, `value2`, `helper` o `utils` cuando exista un nombre de dominio más preciso.

## 9. Imports y organización

- Agrupa imports por librerías externas, core/store/services y componentes locales.
- No uses imports circulares.
- No exportes todo desde barriles enormes si eso oculta dependencias o causa ciclos.
- Prefiere imports explícitos y cercanos al dominio.
- Elimina imports, variables y código muerto antes de terminar.

## 10. Manejo de números

- Toda economía usa `Decimal` cuando exista precisión monetaria o crecimiento exponencial.
- No conviertas repetidamente `Decimal` a `number` salvo para renderizar progreso, porcentajes o valores visuales acotados.
- La conversión a formato visual ocurre en `core/format.ts` o utilidades equivalentes.

## 11. Comentarios

- No agregues comentarios obvios que repiten el código.
- Comenta decisiones no evidentes, restricciones de negocio o workaround temporales.
- No borres comentarios existentes sin necesidad.
- El código limpio no sustituye documentación de arquitectura o fórmulas.

## 12. Cambios mínimos y refactor responsable

- No refactorices medio proyecto para implementar una pequeña funcionalidad.
- No mezcles refactor masivo y cambio de comportamiento en el mismo commit.
- Si necesitas refactorizar, hazlo en pasos pequeños y verificables.
- Respeta patrones existentes salvo que una regla de este directorio indique corregirlos.

## 13. Prohibiciones prácticas

- No uses `any` salvo integración externa inevitable; documenta el motivo.
- No uses `ts-ignore` o `ts-expect-error` para ocultar errores sin justificación.
- No dejes valores mágicos repetidos en varias capas.
- No dejes código comentado sin explicación.
- No agregues estados duplicados que puedan derivarse de estado existente.
- No crees utilidades globales para una función usada una sola vez en un solo dominio.

## 14. Checklist de código limpio

Antes de finalizar una tarea verifica:

- archivos de código dentro del límite de 300 líneas;
- responsabilidades separadas;
- componentes reutilizados cuando corresponde;
- endpoints organizados por dominio;
- variables de entorno centralizadas;
- imports sin ciclos evidentes;
- nombres claros;
- sin `any` innecesarios;
- sin código muerto;
- sin lógica de negocio incrustada en JSX.
