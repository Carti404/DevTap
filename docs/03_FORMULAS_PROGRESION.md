# DevTap — Correcciones de progresión y fórmulas matemáticas

## Objetivo de este documento

Este documento corrige las inconsistencias detectadas en el GDD original y establece una primera versión balanceable de las fórmulas.

Estas fórmulas son la base inicial de implementación. No representan el balance final: deberán validarse con simulaciones y pruebas de juego reales.

---

# 1. Convenciones numéricas

## Tipos numéricos

- Monedas: `Decimal`, representadas internamente con precisión arbitraria.
- Bits: `Decimal`, con visualización de hasta 3 decimales.
- XP: `Decimal` interno, visualizado como entero redondeado hacia abajo.
- Niveles y contadores: enteros.

No se usará `BigInt` para monedas porque las fórmulas incluyen multiplicadores decimales. `decimal.js` será la única representación numérica principal de economía.

## Unidades de probabilidad

Internamente todas las probabilidades se guardan como decimales entre 0 y 1.

Ejemplos:

- 100% = `1`
- 10% = `0.1`
- 2% = `0.02`
- 0.05% = `0.0005`
- 0.01% = `0.0001`

---

# 2. Corrección de la curva de experiencia

## Problema original

El GDD original mezclaba una tabla de XP con valores como 340,000 para CTO y una fórmula:

```text
XP_Requerida(nivel) = 100 * nivel^1.85
```

Esa fórmula no reproduce la tabla. Incluso acumulando todos los niveles hasta CTO, el resultado era cercano a 36,933 XP, muy lejos de 340,000 XP.

## Corrección adoptada

La tabla de carrera será la fuente autoritativa para los 11 niveles. No se usará la fórmula `100 * nivel^1.85`.

La tabla se interpreta como **XP acumulada necesaria para alcanzar cada nivel**.

| Nivel | Cargo | XP acumulada | XP necesaria desde el nivel anterior |
|---:|---|---:|---:|
| 1 | Universidad | 0 | 0 |
| 2 | Pasantía | 350 | 350 |
| 3 | Becario | 1,450 | 1,100 |
| 4 | Desarrollador Jr | 4,500 | 3,050 |
| 5 | Desarrollador Semi Sr | 11,200 | 6,700 |
| 6 | Desarrollador Sr | 24,000 | 12,800 |
| 7 | Scrum Master | 46,000 | 22,000 |
| 8 | Project Manager | 82,000 | 36,000 |
| 9 | Tech Lead | 138,000 | 56,000 |
| 10 | Director de Ingeniería | 220,000 | 82,000 |
| 11 | CTO | 340,000 | 120,000 |

## Cálculo de progreso

```text
xpActual = XP acumulada total del jugador
xpInicioNivel = tablaXp[nivelActual]
xpObjetivo = tablaXp[nivelActual + 1]

progresoNivel = (xpActual - xpInicioNivel) / (xpObjetivo - xpInicioNivel)
```

`progresoNivel` se limita entre 0 y 1.

---

# 3. Ganancia de XP

## XP base por tap manual

```text
xpBaseTap = 1 + floor((nivelCarrera - 1) / 2)
```

Ejemplos:

| Nivel | XP base por tap |
|---:|---:|
| 1-2 | 1 |
| 3-4 | 2 |
| 5-6 | 3 |
| 7-8 | 4 |
| 9-10 | 5 |
| 11 | 6 |

## XP final por tap manual

```text
xpPorTap = xpBaseTap * multiplicadorCombo * multiplicadorPrestigio
```

El multiplicador de uptime no aumenta XP. Uptime acelera monedas, pero no la progresión profesional. Esto evita que el minijuego de servidores sea obligatorio para avanzar de cargo.

## XP de taps automáticos

```text
xpPorTapAutomatico = xpBaseTap * 0.20 * multiplicadorPrestigio
```

Los taps automáticos:

- sí generan monedas;
- sí generan una fracción de XP;
- no aumentan el combo;
- no activan críticos;
- no pueden hacer drop de Bits.

Esto mantiene el valor del juego activo.

## XP por servidores

```text
xpServidor = 25 * nivelCarrera * multiplicadorPrestigio
```

## XP por resolver bug

```text
xpBug = 40 * nivelCarrera * multiplicadorPrestigio
```

---

# 4. Sistema de combo

## Ventana de combo

```text
ventanaComboBase = 1.25 segundos
```

Si el jugador no realiza un tap manual dentro de la ventana, el combo se reinicia.

Frontend modifica la ventana:

```text
ventanaComboFrontend = ventanaComboBase * 1.5
ventanaComboFrontend = 1.875 segundos
```

## Contador de combo

Cada tap manual incrementa el contador en 1.

```text
comboCount = min(comboCount + 1, 100)
```

## Multiplicador de combo

```text
comboMultiplier = 1 + (comboCap - 1) * (comboCount / 100)
```

Valores de `comboCap`:

- base: 10
- Frontend: 15

Ejemplos con cap base x10:

| Combo | Multiplicador |
|---:|---:|
| 0 | x1.00 |
| 25 | x3.25 |
| 50 | x5.50 |
| 75 | x7.75 |
| 100 | x10.00 |

## Reglas importantes

- Solo los taps manuales aumentan combo.
- Cambiar temporalmente a otra vista no reinicia el combo; reinicia solo por tiempo.
- El jugador puede mantener combo mientras resuelve servidores, pero deberá volver al teclado antes de que expire la ventana.
- Esto convierte al combo en una decisión de ritmo y no en una penalización por navegar la interfaz.

---

# 5. Ganancia por tap

## Potencia base

```text
tapPowerBase = 1 + 0.75 * (nivelCarrera - 1)
```

Ejemplos:

| Nivel | Potencia base |
|---:|---:|
| 1 | 1.00 |
| 2 | 1.75 |
| 5 | 4.00 |
| 8 | 6.25 |
| 11 | 8.50 |

## Fórmula completa

```text
tapBase =
    tapPowerBase
    * multiplicadorMejorasTap
    * multiplicadorCombo
    * multiplicadorUptime
    * multiplicadorRama
    * multiplicadorPermanenteMonedas
    * multiplicadorPrestigio
```

## Golpe crítico

```text
si random(0, 1) < critChance:
    gananciaTap = tapBase * critMultiplier
si no:
    gananciaTap = tapBase
```

Valores base:

```text
critChanceBase = 0.02      # 2%
critMultiplierBase = 2.5   # x2.5
```

## Multiplicador esperado de críticos

Para balancear, el valor esperado del crítico se calcula así:

```text
expectedCritMultiplier = 1 + critChance * (critMultiplier - 1)
```

Ejemplo base:

```text
expectedCritMultiplier = 1 + 0.02 * (2.5 - 1)
                       = 1.03
```

El crítico base representa aproximadamente un +3% de ganancia esperada, no un +150% permanente.

---

# 6. Producción pasiva

La producción pasiva se construye sumando generadores o mejoras automatizadas.

```text
monedasPorSegundoBase = suma(
    produccionBase[i] * nivelGenerador[i]
)
```

## Producción pasiva final activa

```text
monedasPorSegundo =
    monedasPorSegundoBase
    * multiplicadorRamaPasiva
    * multiplicadorPermanenteMonedas
    * multiplicadorPrestigio
```

Uptime aplica a producción activa en sesión:

```text
monedasPorSegundoEnSesion = monedasPorSegundo * multiplicadorUptime
```

## Offline

El cálculo offline no incluye combo ni uptime. Esto evita explotar estados temporales justo antes de cerrar el juego.

En guardados de cuenta, el servidor limita el incremento de `offlineMinutes` según el tiempo transcurrido desde la última escritura registrada en servidor. Si hay conflicto, el guardado más reciente prevalece y solo se corrige ese contador. La primera migración desde un cliente sin historial se acepta como estado inicial.

```text
segundosValidosOffline = min(segundosDesconectado, limiteOfflineSegundos)

gananciaOffline =
    monedasPorSegundo
    * segundosValidosOffline
    * eficienciaOffline
```

Valores base:

```text
limiteOfflineBase = 1800 segundos       # 30 minutos
eficienciaOfflineBase = 0.50            # 50%
bonusTiempoOfflinePorNivel = 300 segundos # +5 minutos por nivel de Tiempo offline
limiteOfflineMaximo = 28800 segundos    # 8 horas
```

La mejora temporal **Tiempo offline** aumenta el tope de acumulación:

```text
limiteOfflineSegundos = min(
    limiteOfflineMaximo,
    limiteOfflineBase + nivelTiempoOffline * bonusTiempoOfflinePorNivel
)
```

## Boost temporal inicial

Mientras no exista monetización recompensada, el boost usa un ciclo de disponibilidad:

```text
duracionBoost = 60 segundos
multiplicadorBoost = x2 monedas
cicloBoost = 360 segundos desde la activación
```

El boost multiplica monedas por tap y producción en sesión. No multiplica XP, Bits ni progreso offline.

## Capa frontend del proyecto inicial

La primera capa del proyecto usa trabajo de construcción independiente de las monedas. Solo los taps activos la avanzan; la producción pasiva y el progreso offline no construyen interfaz.

```text
trabajoFrontendTotal = 1000 unidades
trabajoFrontendPorTap = max(1, floor(poderBaseTap * multiplicadorMejoraTap * multiplicadorCombo))
progresoFrontend = min(100%, trabajoFrontendAcumulado / trabajoFrontendTotal)
```

Críticos, boost, uptime y monedas generadas no aumentan directamente el trabajo de frontend. Las mejoras de poder por tap y los combos sí aceleran la construcción porque representan escribir más y mejor código.

La simulación visual de la página aparece progresivamente: navegación desde 10%, hero desde 35%, primera tarjeta desde 60% y segunda tarjeta desde 85%.

Compatibilidad de guardado: los clientes actuales solicitan `schema=2` al endpoint de guardado. Los clientes v1 reciben la nube sin el campo aditivo `project`; si sobrescriben su partida, el servidor conserva el progreso de proyecto ya existente. En invitados, el proyecto se guarda en una entrada local separada para que una pestaña v1 pueda seguir leyendo el guardado base.

---

# 7. Uptime de servidores

## Activación

Completar una ruta de servidores activa uptime durante 60 segundos.

## Cadena de uptime

```text
uptimeMultiplier = 1                         # si no hay uptime
uptimeMultiplier = min(5, 1 + cadenaUptime)  # si hay uptime activo
```

Resultado:

| Cadena | Multiplicador |
|---:|---:|
| 0 | x1 |
| 1 | x2 |
| 2 | x3 |
| 3 | x4 |
| 4+ | x5 |

## Extensión

Si el jugador completa otra ruta mientras uptime sigue activo:

```text
cadenaUptime = min(cadenaUptime + 1, 4)
tiempoUptime = min(tiempoUptime + 30, 120 segundos)
```

Si la ruta falla:

```text
cadenaUptime = 0
uptime termina inmediatamente
```

---

# 8. Eventos de bug en producción

## Frecuencia inicial

Después del tutorial, los bugs pueden aparecer dentro de una ventana pseudoaleatoria:

```text
proximoBugEn = random(120, 240) segundos
```

No puede haber más de un bug activo a la vez.

## Dificultad corregida

La versión original exigía entre 10 y 50 taps en menos de 8 segundos. El rango era demasiado amplio y poco accesible.

Nueva fórmula:

```text
tapsRequeridosBug = clamp(8 + 2 * nivelCarrera, 10, 28)
tiempoLimiteBug = 8 + floor(tapsRequeridosBug / 10)
```

Ejemplos:

| Nivel | Taps requeridos | Tiempo límite |
|---:|---:|---:|
| 1 | 10 | 9 s |
| 5 | 18 | 9 s |
| 8 | 24 | 10 s |
| 11 | 28 | 10 s |

## Recompensa en monedas

```text
recompensaBugMonedas = monedasPorSegundo * 120 + tapBase * 20
```

Si todavía no existe producción pasiva, la segunda parte evita que la recompensa sea insignificante.

## Recompensa en Bits

```text
recompensaBugBits = 0.02 + 0.005 * nivelCarrera
```

Ejemplos:

| Nivel | Bits por bug |
|---:|---:|
| 1 | 0.025 |
| 5 | 0.045 |
| 11 | 0.075 |

## Penalización por fallo

```text
penalizacionPasiva = 0.50
duracionDowntime = 60 segundos
```

Durante downtime:

```text
produccionPasivaEfectiva = produccionPasiva * (1 - penalizacionPasiva)
```

DevOps reduce la penalización.

---

# 9. Ramas de especialización corregidas

Los valores originales eran demasiado extremos. Esta es la primera versión corregida.

## Frontend — jugador activo

```text
critChanceRama = +0.03              # +3 puntos porcentuales
ventanaCombo = base * 1.5
comboCap = 15
```

No aumenta producción pasiva.

## Backend — jugador pasivo

```text
multiplicadorRamaPasiva = 1.35      # +35%
recompensaServidores = base * 1.50  # +50%
```

No aumenta combo ni críticos.

## DevOps — estabilidad y offline

```text
bonusLimiteOffline = 7200 segundos  # +2 horas
reduccionPenalizacionBugs = 0.50    # reduce el downtime un 50%
```

La penalización base del 50% se convierte en 25%:

```text
penalizacionFinal = penalizacionBase * (1 - reduccionPenalizacionBugs)
penalizacionFinal = 0.50 * 0.50 = 0.25
```

## Cambio de rama

Cambiar de rama no será trivialmente gratuito.

```text
costoCambioRama = 1000 * nivelCarrera^2 monedas
cooldownCambioRama = 1800 segundos
```

Esto evita que el jugador cambie constantemente para optimizar cada microsituación.

---

# 10. Costos de mejoras

## Costo individual

```text
costo(n) = costoBase * factorCrecimiento^n
```

Donde `n` es el nivel actual de la mejora antes de comprar.

## Costo de comprar varios niveles

```text
costoTotal(n, cantidad) =
    costoBase * factor^n * ((factor^cantidad - 1) / (factor - 1))
```

Esto permite implementar botones de compra x1, x10 o max.

## Factores iniciales

- mejoras comunes con monedas: `1.13` a `1.15`;
- mejoras permanentes con Bits: `1.30` a `1.50`.

---

# 11. Economía de Bits corregida

## Cambio de nombre

La moneda premium ficticia se llamará **Bits** en implementación. No se usará Bitcoin para evitar confusión con criptomonedas reales.

## Drop por tap manual

```text
probabilidadDropBitsBase = 0.0001       # 0.01%
cantidadPorDrop = 0.05 Bits
```

Solo taps manuales pueden generar drops aleatorios.

## Mejora Miner Node

```text
probabilidadDropBits =
    probabilidadDropBitsBase
    + nivelMinerNode * 0.00002
```

Cada nivel añade 0.002 puntos porcentuales.

Límite:

```text
nivelMinerNodeMax = 10
probabilidadMaxima = 0.0001 + 10 * 0.00002
                   = 0.0003
                   = 0.03%
```

## Valor esperado por tap

```text
bitsEsperadosPorTap = probabilidadDropBits * cantidadPorDrop
```

Base:

```text
bitsEsperadosPorTap = 0.0001 * 0.05
                    = 0.000005 Bits/tap
```

A 5 taps por segundo:

```text
bitsPorHora = 0.000005 * 5 * 3600
            = 0.09 Bits/hora
```

Esto corrige la economía original, donde el jugador podía aproximarse a 1 BTC/hora antes de mejoras.

## Regla de monetización

Los anuncios recompensados no deberían entregar grandes cantidades directas de Bits. Es preferible que otorguen:

- boosters temporales;
- duplicación de ganancias offline;
- time skips limitados;
- cosméticos no premium;
- pequeñas cantidades solo en eventos especiales.

Esto protege el valor de la moneda premium.

---

# 12. Mejoras permanentes con Bits

## Tabla inicial de balance

| Mejora | Costo inicial | Factor | Nivel máximo | Efecto por nivel |
|---|---:|---:|---:|---|
| Enfriamiento Líquido | 0.25 Bits | 1.30 | 20 | +0.2% crit chance |
| Overclock CPU | 0.40 Bits | 1.35 | 20 | +0.2x crit multiplier |
| Memoria Server | 0.30 Bits | 1.30 | 8 | +30 min offline cap |
| Algoritmo Optimizador | 0.50 Bits | 1.35 | 20 | +5% monedas global, aditivo |
| Miner Node | 0.80 Bits | 1.50 | 10 | +0.002% drop de Bits |

## Límites derivados

### Crit chance

```text
critChanceTotal = min(
    0.10,
    critChanceBase + critChanceRama + nivelEnfriamiento * 0.002
)
```

El máximo total temporal es 10%.

### Crit multiplier

```text
critMultiplierTotal = min(
    8.0,
    critMultiplierBase + nivelOverclock * 0.2
)
```

### Offline cap

```text
limiteOfflineSegundos = min(
    28800,  # 8 horas
    limiteOfflineBase + bonusDevOps + nivelMemoriaServer * 1800
)
```

### Ganancia global permanente

```text
multiplicadorPermanenteMonedas = 1 + nivelAlgoritmoOptimizador * 0.05
```

Con nivel máximo 20:

```text
multiplicadorMaximo = 1 + 20 * 0.05 = x2
```

---

# 13. Prestigio: Exit de Startup

## Requisito

```text
nivelCarrera >= 11
```

## Reinicio

Se reinicia:

- nivel de carrera;
- XP acumulada;
- monedas comunes;
- mejoras temporales;
- producción pasiva;
- uptime;
- combo.

Se conserva:

- Bits;
- mejoras permanentes compradas con Bits;
- cosméticos;
- cantidad de exits;
- logros.

## Multiplicador de prestigio corregido

```text
multiplicadorPrestigio = 1 + 0.5 * exits
```

Este multiplicador es **aditivo**, no compuesto.

Ejemplos:

| Exits | Multiplicador |
|---:|---:|
| 0 | x1.0 |
| 1 | x1.5 |
| 2 | x2.0 |
| 3 | x2.5 |
| 4 | x3.0 |

## Interpretación correcta

Aunque el valor absoluto aumenta siempre en +0.5, el valor relativo de cada exit disminuye. Por eso el prestigio no debe depender solo del multiplicador.

Cada exit también debe acercar al jugador a desbloqueos cualitativos:

- automatización adicional;
- slots de habilidades;
- cosméticos de prestigio;
- mejoras de QoL;
- nuevos modificadores de servidores.

---

# 14. Orden recomendado de implementación matemática

1. XP y tabla de carrera.
2. Monedas por tap.
3. Combo.
4. Producción pasiva simple.
5. Costos de mejoras.
6. Offline.
7. Críticos.
8. Uptime.
9. Bugs.
10. Ramas.
11. Bits.
12. Prestigio.

Esta secuencia permite probar el juego desde el primer día sin esperar a que todos los sistemas estén completos.
