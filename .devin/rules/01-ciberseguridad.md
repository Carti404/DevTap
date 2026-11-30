---
description: "Reglas obligatorias de ciberseguridad defensiva para DevTap"
trigger: always_on
---

# Regla 01 — Ciberseguridad

Estas reglas son obligatorias en todo cambio. Aplican a frontend, lógica de juego, servicios móviles, backend futuro, scripts y configuración.

## 1. Secretos y credenciales

- Nunca escribas secretos reales en código, documentación, pruebas, logs, commits o comentarios.
- Nunca agregues al control de versiones archivos como `.env`, `.env.local`, llaves privadas, certificados, tokens o recibos de compra.
- Los valores sensibles solo se referencian mediante nombres de variable, nunca mediante su valor.
- Si necesitas documentar una variable, usa placeholders como `DEVTAP_API_KEY=changeme` únicamente en `.env.example`.
- Si detectas un secreto expuesto, no lo sigas copiando. Repórtalo al usuario inmediatamente y recomienda revocarlo/rotarlo.
- No uses herramientas ni comandos para buscar credenciales en el equipo del usuario.

## 2. Dependencias y cadena de suministro

- No agregues dependencias sin justificar su necesidad.
- Revisa primero si el proyecto ya contiene una librería equivalente.
- Usa versiones exactas o rangos controlados; evita `latest`, `*` y actualizaciones automáticas implícitas.
- Prefiere versiones publicadas hace más de 7 días y con adopción razonable.
- No modifiques configuraciones de seguridad del proyecto para evadir fallos de build, auditoría o CI.
- No instales paquetes desconocidos para resolver rápidamente un problema si existe una solución estándar.

## 3. Entrada, salida e inyección

- Trata toda entrada del usuario, red, almacenamiento local o servicios externos como no confiable.
- Valida forma, tipo, rango y longitud antes de usar datos.
- No insertes HTML no sanitizado en React. Evita `dangerouslySetInnerHTML` salvo necesidad explícita y sanitización documentada.
- No concatenes consultas SQL, comandos shell o rutas de archivos con datos no controlados.
- Cuando exista backend, usa parámetros preparados, validación de esquemas y control estricto de rutas.
- Normaliza y valida rutas para prevenir path traversal.

## 4. Autenticación, autorización y sesiones futuras

- Aplica mínimo privilegio: cada servicio o usuario solo debe tener los permisos indispensables.
- No confíes en el cliente para validar permisos, compras, moneda premium o progreso importante.
- La validación del cliente es experiencia de usuario; la validación del servidor es seguridad.
- Los tokens de sesión nunca se guardan en texto plano ni se registran en logs.
- Usa expiración, rotación y revocación cuando existan sesiones.

## 5. Economía del juego e integridad

- Las monedas premium, compras, entitlements, logros y recompensas no deben depender únicamente del estado local.
- El guardado local es conveniente para prototipo, pero no es una fuente confiable de verdad.
- RevenueCat o el backend correspondiente debe validar compras antes de otorgar beneficios permanentes.
- No expongas en cliente claves privadas, secretos de validación ni lógica sensible de anti-fraude.
- Diseña la economía para tolerar datos corruptos: valida rangos, versiones de guardado y operaciones imposibles.

## 6. Almacenamiento local y móvil

- `localStorage`, `AsyncStorage` y preferencias de Capacitor no son almacenamiento seguro.
- No guardes ahí secretos, llaves privadas ni información personal sensible.
- Versiona el esquema de guardado y valida los datos antes de cargarlos.
- Ante inconsistencias, usa un estado seguro por defecto en lugar de ejecutar datos corruptos.

## 7. Logging y errores

- Los logs no deben contener tokens, contraseñas, correos completos, recibos, datos de pago ni secretos.
- Los errores visibles al usuario deben ser comprensibles sin exponer stack traces, rutas internas o detalles de infraestructura.
- Registra solo lo necesario para depurar y respeta privacidad.
- No silencies errores críticos con `try/catch` vacíos.

## 8. Red, anuncios y compras

- Usa HTTPS en todos los servicios externos cuando exista backend.
- Valida respuestas externas antes de transformarlas en estado del juego.
- Los anuncios recompensados deben confirmar la recompensa mediante callbacks o validación apropiada; no basta con que el usuario abra un anuncio.
- Las compras deben manejar estados pendiente, cancelado, restaurado, fallido y duplicado.

## 9. Privacidad y cumplimiento

- Minimiza datos personales recolectados.
- No agregues analítica o tracking sin declarar qué datos captura.
- Considera consentimiento publicitario, privacidad y restricciones regionales antes de integrar anuncios.
- No uses el nombre de activos financieros reales para insinuar valor monetario dentro del juego.

## 10. Criterios de alto riesgo

Detén el trabajo y consulta al usuario antes de:

- modificar políticas de seguridad, auditoría, firma o cumplimiento;
- cambiar configuración de pagos, anuncios, certificados o despliegue;
- deshabilitar validaciones de seguridad;
- rotar, borrar o exportar credenciales;
- implementar sincronización en nube con datos de usuarios;
- publicar builds firmados o subir artefactos a tiendas.

## 11. Revisión obligatoria antes de terminar una tarea

Antes de considerar completo un cambio, verifica:

- no hay secretos ni datos sensibles nuevos;
- no se introdujo HTML, comandos o consultas inseguras;
- no se agregaron dependencias innecesarias;
- la validación importante no ocurre solo en cliente;
- los errores no exponen información interna;
- la funcionalidad no convierte datos corruptos en estado válido.
