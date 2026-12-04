# 06 · Rediseño «Studio» v2 y correo transaccional

Fecha: 4 de diciembre de 2026 · Rama de trabajo: `feature/v2-smtp-rediseno` (integrada en `develop` y `main`).

## 1. Correo (SMTP) y códigos OTP

### Qué hace
| Flujo | Disparador | Correo | Cómo se completa |
|---|---|---|---|
| Verificación de correo | `POST /api/auth/register` | Código de 6 dígitos + botón «Verificar mi correo» | `POST /api/auth/verify-email {email, code}` o enlace `#/verificar?email=…&code=…` |
| Reenviar verificación | `POST /api/auth/resend-verification` (requiere sesión) | Código nuevo (invalida el anterior) | Igual que arriba; enfriamiento de 45 s (429) |
| Recuperación | `POST /api/auth/forgot-password` | Código de 6 dígitos **y** enlace de un solo uso | `POST /api/auth/reset-password {email, code, password}` o `{token, password}` |

- Códigos: `crypto.randomInt`, se guardan como `sha256(propósito:usuario:código)` en la tabla `email_codes`, vencen en 30 min, máximo 5 intentos (después se invalidan) y uno activo por propósito.
- Al cambiar la contraseña se revocan todas las sesiones y el correo queda verificado (demostró acceso al buzón).
- `GET /api/auth/me` y el resto devuelven `emailVerified`. La verificación **no bloquea** el juego: el jugador puede «Hacerlo después» y verificar desde Ajustes → Cuenta.
- Respuesta de recuperación siempre genérica (no revela si el correo existe). Límites por IP: 10 intentos de código cada 5 min.
- Si el SMTP falla, el registro no se rompe: se registra el error (sin datos sensibles) y el usuario puede reenviar.

### Código
- `server/src/infrastructure/mail/` — `SmtpMailer` (nodemailer, `tls.servername` opcional), `TemplatedAuthMailer`, plantillas HTML en tablas (compatibles con Gmail/Outlook, modo oscuro por `prefers-color-scheme`).
- `server/src/modules/auth/email-code.{repository,service}.ts` — emisión y validación de códigos.
- Frontend: `VerifyEmailScreen`, `ForgotPasswordScreen` (2 pasos) + `ResetCodeForm`, `OtpInput` (pegar, retroceso, `autocomplete=one-time-code`).

### Configuración usada
Servidor de correo de **Devnycs** (Stalwart, remitente `no-reply@devnycs.com.mx`). Las credenciales **no** están en el repo; viven en `backend.env` del servidor.

### Puesta en marcha en kvm8 (pendiente de autorización del ingeniero)
Diagnóstico: desde el contenedor `devtap-backend-dev`, `mail.devnycs.com.mx:465` responde `ECONNRESET`; por la red Docker `dev_network`, `stalwart-mail:465` con `servername=mail.devnycs.com.mx` sí negocia TLS (certificado válido).

1. Respaldar: `cp /home/chamba/devtap/backend.env /home/chamba/devtap/backend.env.bak-$(date +%F)`.
2. Editar `backend.env`:
   ```
   SMTP_HOST=stalwart-mail
   SMTP_TLS_SERVERNAME=mail.devnycs.com.mx
   SMTP_FROM_NAME=DevTap
   ```
3. Reiniciar solo `devtap-backend-dev` (o `touch` del marcador `backend_restart` que usa el deployer).
4. Verificar: registrar una cuenta de prueba con un correo interno y revisar `docker logs devtap-backend-dev` (no debe aparecer `secure TLS connection`).
5. Comprobar SICONE antes y después (no comparte contenedores, pero se valida por política).

## 2. Rediseño visual «Studio» v2

Basado en el lenguaje de SpyderQ v2, con la identidad DevTap:

- **Tipografía**: Plus Jakarta Sans (variable 200–800, OFL, local) + JetBrains Mono para código.
- **Paleta** (`src/styles/tokens.css`): neutros limpios (`#F3F4F7` / `#0F1115`), superficies blancas / `#171A20`, azul `#2F6BEA` como primario, **amarillo DevTap `#FFC93C` como CTA**, violeta `#6D4FD8` como acento.
- **Iconos**: set propio duotono (`src/components/ui/icons/iconPaths.ts`, trazo 1.8 + relleno al 16 %), sin emojis ni stickers.
- **Componentes nuevos**: `Button` (píldora primaria/secundaria/fantasma), `TextField` (relleno suave, icono, ver contraseña), `OtpInput`, `Wordmark` («devtap.» — corrige el «DEVTAP» recortado), `ThemeToggle`, `AuthLayout` + `AuthHero` (banner de código con lluvia matrix y el robot Bit **sin cambios**), `ProfileCard`, `SettingRow` / `SettingSwitch`.
- **Pantallas**: Login, Registro, Verificar, Recuperar, Restablecer y Ajustes siguen el tema claro/oscuro (antes eran oscuras fijas). Inicio saluda «¡Hola, {nombre}!» con chip de nivel; terminal con números de línea y resaltado de sintaxis.
- Se conservaron: menú lateral, robot pixel, lluvia matrix, píldora de combo con flamas, bugs, toasts.
- Eliminado: `AngledButton`, `SpacedWordmark`, `DarkScreen`, `DarkField`, `LockedTiles`, `SquaresBackdrop`, `dark-screens.css`, iconos Kenney, fuentes Fredoka/Nunito.

## Sugerencias para backend
- Pasar los límites por IP a Redis si se escala a más de una instancia (hoy son en memoria).
- Agregar SPF/DKIM/DMARC para `devnycs.com.mx` con remitente propio de DevTap (p. ej. `no-reply@devtap…`) para mejorar entregabilidad.
- Cola de correo con reintentos (BullMQ o tabla `outbox`) en lugar de envío en línea.
- Limpieza periódica de `email_codes` vencidos y de sesiones revocadas.
- Exponer `emailVerified` en el ranking/compras para exigir verificación antes de pagos.
- Endpoint de cambio de correo con doble verificación (correo viejo y nuevo).

## Mejoras futuras
- Modo oscuro real en clientes de correo que ignoran `prefers-color-scheme` (Gmail app).
- Pantalla de perfil (avatar, nombre visible) usando `ProfileCard`.
- Ilustraciones/hero animado por tema de carrera (Universidad → CTO) en el banner de acceso.
- Pruebas visuales de regresión (comparar capturas en CI).
- Internacionalización (inglés) de pantallas y correos.
