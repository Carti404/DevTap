---
description: "Reglas de pruebas unitarias, integración y E2E con Playwright"
trigger: always_on
---

# Regla 04 — Tests y pruebas E2E con Playwright

El objetivo de las pruebas es proteger la economía, la progresión y los flujos críticos del jugador. No se escriben pruebas solo para aumentar cobertura.

## 1. Pirámide de pruebas

El proyecto debe equilibrar tres niveles:

1. **Unitarias:** fórmulas puras de `core/`.
2. **Integración:** store, persistencia, acciones y coordinación de servicios.
3. **E2E:** flujos reales del jugador en navegador con Playwright.

Las reglas matemáticas se prueban principalmente con unitarias. Las interacciones visuales se validan con E2E.

## 2. Herramientas previstas

- Unitarias e integración: Vitest.
- Componentes: Testing Library cuando sea necesario.
- E2E: Playwright.
- Build y typecheck: TypeScript + Vite.

No instales herramientas de test sin actualizar también scripts, configuración y documentación operativa.

## 3. Scripts esperados

Cuando la infraestructura de pruebas esté implementada, deben existir comandos equivalentes a:

```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test",
  "test:e2e:ui": "playwright test --ui",
  "test:all": "npm run build && npm run test && npm run test:e2e"
}
```

Los nombres pueden ajustarse, pero debe existir una forma clara de ejecutar cada nivel.

## 4. Qué debe tener pruebas unitarias

Toda fórmula importante del dominio debe tener pruebas:

- XP por tap;
- tabla de carrera y progreso de nivel;
- multiplicador de combo;
- decaimiento/expiración de combo;
- ganancia base por tap;
- críticos con rolls determinísticos;
- costos de mejoras;
- compras por lotes;
- producción pasiva;
- offline progress;
- uptime;
- recompensas de bugs;
- drop de Bits con probabilidades inyectadas;
- prestigio.

No uses aleatoriedad real en pruebas unitarias. Inyecta valores.

## 5. Determinismo obligatorio

Las pruebas deben controlar:

- tiempo;
- aleatoriedad;
- estado inicial;
- configuración de mejoras;
- tamaño de viewport en E2E.

Si el código necesita tiempo o azar, las funciones deben aceptar esos valores como parámetros o recibir un servicio simulado.

## 6. Organización de pruebas

Estructura recomendada:

```text
src/
├── core/
│   ├── economy.ts
│   └── economy.test.ts
├── store/
│   ├── gameStore.ts
│   └── gameStore.test.ts
tests/
├── e2e/
│   ├── first-session.spec.ts
│   ├── combo.spec.ts
│   ├── progression.spec.ts
│   └── responsive.spec.ts
└── fixtures/
```

También es aceptable una carpeta `tests/unit/` si el proyecto crece, pero no dupliques estructuras sin necesidad.

## 7. Convenciones de pruebas unitarias

Cada prueba debe seguir Arrange / Act / Assert:

```ts
it('calcula el multiplicador de combo en el valor máximo', () => {
  // Arrange
  const comboCount = 100;

  // Act
  const result = comboMultiplier(comboCount);

  // Assert
  expect(result.toNumber()).toBe(10);
});
```

Reglas:

- nombres en español o inglés, pero consistentes dentro del archivo;
- una afirmación principal por prueba cuando sea posible;
- prueba límites y casos inválidos, no solo el camino feliz;
- no pruebes implementaciones internas si puedes validar comportamiento observable.

## 8. Cobertura mínima esperada

Cuando exista infraestructura formal de pruebas:

- `core/`: cobertura alta, objetivo mínimo 80%;
- fórmulas críticas: 100% de ramas relevantes;
- store: acciones principales cubiertas;
- UI: probar comportamiento, no cada detalle visual.

La cobertura es una señal, no una meta absoluta. Una prueba inútil que solo repite implementación no aporta.

## 9. Playwright: configuración esperada

El archivo `playwright.config.ts` debe incluir:

- `baseURL` configurable por entorno;
- ejecución contra servidor local de desarrollo o build preview;
- proyectos para desktop y viewport móvil;
- capturas de pantalla en fallo;
- video o trace en reintento/fallo cuando sea viable;
- timeouts explícitos y razonables.

Ejemplo conceptual de proyectos:

```ts
projects: [
  { name: 'mobile', use: { viewport: { width: 390, height: 844 } } },
  { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
]
```

## 10. Selectores E2E obligatorios

Los tests E2E no deben depender de clases CSS frágiles ni estructura interna.

Usa atributos estables:

```tsx
<button data-testid="keyboard-key-build">...</button>
```

Reglas:

- prefiero roles y texto accesible cuando sean estables;
- usa `data-testid` para elementos de juego o HUD sin texto único;
- no selecciones por clases generadas o utilidades visuales;
- no dependas del orden de nodos si puede cambiar.

## 11. Flujos E2E críticos

El primer conjunto de pruebas E2E debe cubrir:

### Primera sesión

- la aplicación carga sin errores fatales;
- el HUD muestra monedas, Bits, XP y cargo;
- el teclado es visible;
- la terminal es visible.

### Tap manual

- presionar una tecla incrementa monedas;
- presionar una tecla incrementa XP;
- aparece una línea nueva en terminal;
- el contador de taps aumenta;
- el combo incrementa.

### Combo

- taps rápidos aumentan multiplicador;
- al expirar la ventana, el combo se reinicia;
- los elementos visuales no se desbordan en móvil.

### Progresión

- el panel de carrera muestra progreso;
- al alcanzar XP suficiente cambia el cargo o progreso visible;
- el siguiente desbloqueo se comunica correctamente.

### Responsive

- viewport móvil sin scroll horizontal;
- viewport desktop muestra distribución correcta;
- botones tienen área táctil suficiente.

### Estados futuros

Cuando se implementen:

- compra de mejora;
- producción pasiva;
- offline progress;
- uptime;
- bug event;
- cambio de especialización;
- prestigio.

## 12. Datos de prueba y aislamiento

Cada test debe ser independiente.

- Limpia almacenamiento local antes de cada escenario.
- No dependas del orden de ejecución.
- No compartas estado mutable entre tests salvo fixtures controlados.
- Usa datos mínimos necesarios para el escenario.

## 13. Manejo de aleatoriedad en E2E

Los críticos y drops de Bits son aleatorios. Para E2E debe existir un modo de prueba controlado.

Opciones válidas:

- semilla configurable;
- parámetro de entorno público para modo test;
- servicio RNG inyectable;
- mock de probabilidades.

Nunca conviertas una prueba en flaky depender de un evento aleatorio.

## 14. Assertions visuales y accesibilidad

Playwright debe validar:

- elementos visibles;
- texto relevante;
- estados habilitados/deshabilitados;
- ausencia de overflow crítico;
- nombres accesibles cuando aplique.

Las comparaciones de screenshots completos son opcionales y deben usarse con cuidado porque son sensibles a cambios visuales pequeños.

## 15. Artefactos y diagnóstico

Cuando una prueba E2E falle, conserva información útil:

- screenshot;
- trace;
- video si está configurado;
- consola del navegador cuando sea relevante.

No ignores fallos intermitentes. Si un test es flaky, corrige la causa o aísla el escenario.

## 16. Regla de finalización

No consideres completa una funcionalidad si:

- no compila TypeScript;
- no pasan las pruebas unitarias relacionadas;
- no existe o no se actualizó una prueba E2E para un flujo crítico modificado;
- la prueba depende de aleatoriedad no controlada;
- se deshabilitaron tests para hacer pasar la suite.

## 17. Prohibiciones

- No borres tests para ocultar regresiones.
- No uses `test.skip` permanente sin documentar motivo y seguimiento.
- No fuerces esperas arbitrarias largas cuando existe una condición observable.
- No escribas E2E que dependan de servicios reales de pago, anuncios o producción.
- No uses credenciales reales en pruebas.
