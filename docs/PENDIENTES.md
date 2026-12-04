# Pendientes — DevTap

## Para el ingeniero (lógica)
- [ ] Implementar la lógica definitiva en `src/store/logic/` (hoy `starterLogic` es provisional).
- [x] Guardado/carga de partida local y nube con envelope versionado.
- [x] Progreso offline base aplicado al cargar la partida.
- [ ] Pantalla de bienvenida detallada para progreso offline.
- [x] Efecto real del botón de boost (x2 monedas por 60 s, ciclo de 6 min).
- [x] Capa Frontend inicial del proyecto: barra larga, avance por taps y simulación visual de la página.
- [ ] Capas Backend, Base de datos y CI/CD del proyecto inicial.

## Integraciones
- [x] Cliente de autenticación real (backend Fastify + cookies HttpOnly).
- [ ] Anuncios recompensados y compras in-app (sustituir implementaciones nulas).
- [x] Recuperación de contraseña por código OTP y enlace (docs/06).
- [x] Verificación de correo con código de 6 dígitos (docs/06).
- [ ] **kvm8**: aplicar en `backend.env` `SMTP_HOST=stalwart-mail`, `SMTP_TLS_SERVERNAME=mail.devnycs.com.mx`, `SMTP_FROM_NAME=DevTap` y reiniciar `devtap-backend-dev` (requiere visto bueno del ingeniero).
- [ ] Envío de prueba real desde kvm8 a un buzón interno tras el cambio anterior.
- [ ] Remitente propio de DevTap con SPF/DKIM/DMARC.

## UI / contenido
- [x] Set de iconos propio duotono (sin Kenney ni emojis).
- [x] Rediseño «Studio» v2 (SpyderQ v2 + paleta DevTap), wordmark «devtap.» sin recorte.
- [ ] Pantalla de perfil y cambio de correo.
- [ ] **v3 «Arcade IDE»** (docs/07): revisión del ingeniero; si aprueba, integrar `feature/v3-rediseno` en develop/main.
- [ ] Ilustraciones de keycap por mejora y sonido de tecla sincronizado con el logo.
- [ ] Selector de idioma, reporte de errores y créditos.
- [ ] Animación de subida de nivel y de desbloqueo de logro.
- [ ] Revisar en dispositivo Android real (rendimiento de three.js y vibración).

## Calidad
- [ ] Integrar `npm run test:all` en CI.
- [ ] Ampliar pruebas unitarias de catálogos y selectores.
