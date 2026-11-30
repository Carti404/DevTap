# DevTap — Idea principal del juego

## Concepto

**DevTap** es un juego móvil idle / tap-clicker donde el jugador vive la fantasía de convertirse en desarrollador de software, escalar su carrera profesional y convertir una pequeña operación de código en una empresa tecnológica capaz de hacer un **exit**.

La experiencia se apoya en una estética cálida, limpia y adictiva: teclados mecánicos, terminal de código, servidores, bugs de producción y mejoras de hardware, todo presentado con una interfaz **cozy/kawaii** en lugar de la estética hacker oscura tradicional.

## Fantasía del jugador

El jugador empieza como estudiante universitario con un teclado humilde de dos teclas. Cada tap escribe código, genera monedas y otorga experiencia. Con el tiempo desbloquea automatización, servidores, mejores switches, especialización profesional y finalmente la venta de su startup.

El ciclo emocional principal es:

1. **Tocar** el teclado y sentir una respuesta visual, sonora y háptica satisfactoria.
2. **Ver crecer** monedas, XP, combos y producción pasiva.
3. **Invertir** en mejoras de hardware, software e infraestructura.
4. **Resolver incidencias** para mantener la operación activa.
5. **Escalar profesionalmente** desde Universidad hasta CTO.
6. **Vender la startup** y reiniciar con ventajas permanentes.

## Pilares de diseño

### 1. Satisfacción táctil

El tap principal debe sentirse como presionar un teclado mecánico real. La interfaz responderá con:

- movimiento físico de teclas;
- sonidos diferenciados por switch;
- vibración configurable;
- partículas de código y monedas;
- animaciones de combo y críticos.

### 2. Progresión legible

El jugador debe entender en menos de cinco segundos:

- cuánto gana por tap;
- cuánto gana por segundo;
- qué tan cerca está del siguiente cargo;
- qué desbloqueará próximamente;
- por qué le conviene mejorar su equipo.

### 3. Decisiones simples pero significativas

Las decisiones principales serán:

- seguir jugando activamente o dejar producir pasivamente;
- invertir en potencia de tap o producción por segundo;
- priorizar servidores, switches o habilidades;
- elegir una especialización: Frontend, Backend o DevOps;
- decidir cuándo realizar un exit.

### 4. Monetización no invasiva

No habrá anuncios forzados ni banners invasivos. La monetización se apoyará en:

- anuncios recompensados voluntarios;
- paquetes de moneda premium ficticia;
- cosméticos de switches, keycaps y terminal;
- pase opcional para saltar anuncios recompensados.

## Core Gameplay Loop

```text
Tap en teclado
    ↓
Genera código, monedas y XP
    ↓
Sube combo y probabilidad de recompensas
    ↓
Invierte en mejoras y automatización
    ↓
Desbloquea servidores y eventos
    ↓
Mantiene uptime y resuelve bugs
    ↓
Multiplica ganancias
    ↓
Sube de cargo profesional
    ↓
Llega a CTO y ejecuta Exit de Startup
    ↓
Reinicia con multiplicadores permanentes
```

## Vista principal del MVP

La primera versión visual debe comunicar claramente:

- HUD superior con Monedas, Bits, XP y cargo actual;
- terminal donde aparece código generado;
- teclado mecánico de dos teclas;
- barra de combo;
- panel de producción pasiva;
- progreso hacia el siguiente cargo;
- acceso visual a futuras secciones: servidores, mejoras, tienda y especialización.

## Ramas profesionales

Desde el rango de Desarrollador Semi Senior el jugador podrá especializarse:

- **Frontend:** juego activo, críticos, combos más largos y mayor techo de multiplicador.
- **Backend:** producción pasiva, servidores y recompensas idle.
- **DevOps:** eficiencia offline, estabilidad y menores penalizaciones por bugs.

## Prestigio: Exit de Startup

Al llegar a CTO, el jugador puede vender la empresa.

El exit:

- reinicia cargo, monedas comunes y mejoras temporales;
- conserva cosméticos, Bits y mejoras permanentes;
- otorga el estatus de Inversionista Ángel;
- aumenta permanentemente la producción global.

## Tono visual

- Fondos crema y lavanda.
- Bordes café oscuro `#3D2B1F`.
- Botones redondeados tipo squircle.
- Sombras suaves y acabados glossy.
- Iconografía amigable de hardware, código y servidores.
- Animaciones con rebote suave y feedback inmediato.

## Objetivo del primer prototipo

El primer objetivo no es implementar todo el juego, sino construir una **vertical visual** que permita responder:

> ¿Se entiende la fantasía del juego y resulta satisfactorio presionar el teclado?

Por eso el primer prototipo prioriza:

1. interfaz visual principal;
2. taps interactivos;
3. monedas y XP visibles;
4. combo funcional básico;
5. terminal animada;
6. diseño responsive orientado a móvil.

Las compras, anuncios, prestigio completo, servicios nativos y backend quedan fuera del primer prototipo.
