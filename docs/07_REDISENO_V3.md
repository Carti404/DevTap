# 07 · Rediseño v3 «Arcade IDE»

Fecha: 4 de diciembre de 2026 · Rama: `feature/v3-rediseno` (local, pendiente de visto bueno del ingeniero; no se sube a develop/main).

## Por qué v2 se veía genérico (diagnóstico)
- Era un «dashboard SaaS»: tarjetas blancas idénticas con radio 24–28 px, borde de 1 px casi invisible y sombra difusa — la receta por defecto de shadcn/Tailwind.
- Iconos de trazo fino tipo Lucide: correctos pero sin personalidad, nada que ver con los stickers y keycaps de las referencias del ingeniero.
- Una sola familia tipográfica (Plus Jakarta) en todos los pesos: titulares «tímidos», sin contraste de voz.
- Sin textura ni ilustración: fondos planos con degradados radiales suaves.
- Perdimos lo que hacía único al login v1 (estilo Colorma, juego): v2 parecía el login de una app de banca.
- Todo con el mismo peso visual; ningún elemento protagonista por pantalla.

## Dirección de arte v3
DevTap es un videojuego dentro de un IDE: el mundo está hecho de **keycaps, monitores y archivos**.
- **Keycaps reales**: botones, pestañas, iconos de ajustes, celdas OTP y teclas de juego tienen cara, faldón inferior y presión física (`translateY` + faldón que se comprime).
- **Tinta y sombra dura**: contornos de 2 px en índigo (`--dt-ink-line`) y sombras desplazadas sin desenfoque (`0 3–5px 0`), como stickers de juego.
- **Papel de cuaderno / IDE nocturno**: claro sobre papel cálido `#F4EEE2` con retícula de puntos; oscuro índigo `#13122B`.
- **Tipografía con voz**: Bricolage Grotesque 800 (titulares), Plus Jakarta Sans (UI), JetBrains Mono (código/cifras) y **Silkscreen** (etiquetas pixel que conversan con Bit).
- **Firma**: el logo «DEVTAP» escrito con 6 keycaps de colores que se teclean en secuencia (GSAP); cada formulario es una «pestaña de archivo» (`login.tsx`, `registro.tsx`, `verificar.ts`, `recuperar.ts`, `nueva-clave.ts`, `ajustes.json`).
- **Protagonista por pantalla**: en acceso, un monitor CRT con lluvia de código, un comando que se escribe solo y **Bit (sin cambios)** con globo de diálogo; en inicio, el monitor de código y las dos keycaps de juego.
- Paleta de keycaps: azul `#335EEB`, menta `#2FCF8A`, amarillo DevTap `#FFC93C` (CTA), coral `#FF6B6B`, violeta `#6E4FE0`. Textos en AA sobre cada cara.

## Qué cambió respecto a v2
| Área | v2 «Studio» | v3 «Arcade IDE» |
|---|---|---|
| Login/registro/OTP | Banner + tarjeta SaaS | Logo keycaps + monitor CRT con Bit + tarjeta-archivo |
| Botones | Píldoras planas | Keycaps con faldón y presión |
| Campos | Relleno gris suave | «Línea de terminal» hundida con etiqueta pixel |
| OTP | Cajas planas | 6 keycaps que se hunden y pintan al escribir |
| Iconos | Trazo 1.8 duotono 16 % | Sticker: trazo 2.1 + relleno sólido según contexto |
| Ajustes | Lista con chevrons | Tarjeta de jugador, pestañas keycap, tiles de tecla y switches físicos |
| Juego | Tarjetas blancas | Tarjetas entintadas, precios en keycap, barras pixel, menú con ítem activo keycap |

Código: `src/styles/arcade.css` (base y receta keycap), `game.css`, `terminal.css`, `fields.css`, `auth.css`, `settings.css`, `forms.css`; componentes `KeycapLogo`, `AuthHero` (CRT), `AuthLayout` (tarjeta-archivo). Backend SMTP/OTP de v2 sin cambios.

## Licencias
Bricolage Grotesque y Silkscreen: SIL OFL 1.1 (archivos woff2 locales, sin CDN).

## Sugerencias para backend
- Exponer en `GET /api/auth/me` el nivel y título de carrera para mostrarlos en la tarjeta de jugador sin calcularlos en cliente.
- Endpoint de avatar/color de keycap del jugador (personalización persistente entre dispositivos).
- Mantener pendiente del plan SMTP de kvm8 (docs/06) antes de probar verificación real.
- Telemetría mínima (anónima) de embudo registro → verificación para medir el efecto del rediseño.

## Mejoras futuras
- Sonido de tecla mecánica sincronizado con la animación del logo y de los botones keycap.
- Variantes de color del monitor CRT según el tema de IDE elegido en Personalizar.
- Pantalla de carga con el logo de keycaps tecleándose mientras se restaura la sesión.
- Ilustraciones de keycap para cada mejora (sustituir los iconos genéricos de la lista).
- Versión de escritorio con panel lateral de estadísticas (hoy marco de teléfono centrado).
