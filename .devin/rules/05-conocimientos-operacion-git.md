---
description: "Conocimientos operativos: dominios, entornos, SSH, Git, ramas, commits y releases"
trigger: always_on
---

# Regla 05 — Conocimientos operativos, entornos y control de versiones

Todo agente debe entender cómo se desarrolla, versiona, despliega y protege DevTap antes de modificar configuración o proponer cambios operativos.

## 1. Dominios y conceptos de red

Un dominio es el nombre público que apunta a un servicio mediante DNS. Distingue correctamente entre dominio raíz, subdominio, registro DNS, certificado TLS, entorno, URL pública y endpoint interno.

- No inventes dominios ni URLs. Si no existe uno definido, indica que falta configurarlo.
- Producción y desarrollo no deben compartir endpoints si eso puede mezclar datos.
- No publiques URLs internas o sensibles en documentación pública.
- No cambies DNS, certificados, hosting ni despliegues sin autorización explícita.
- El prototipo móvil puede no requerir dominio propio, pero backend, analítica, compras o sincronización sí requerirán decisiones claras.

## 2. Entornos

Mantén separación conceptual entre entornos:

### Local

- se ejecuta en la máquina del desarrollador;
- usa datos de prueba y mocks;
- no usa credenciales productivas;
- puede carecer de backend.

### Development

- entorno compartido de integración, si existe;
- recibe código desde `develop`;
- usa servicios no productivos y datos sintéticos.

### Staging / QA

- validación previa a producción;
- debe parecerse a producción;
- no usa datos personales reales salvo autorización y protección;
- permite pruebas E2E, compras sandbox y anuncios de prueba.

### Production

- entorno real de usuarios;
- solo recibe código estable desde `main` o releases aprobadas;
- usa credenciales protegidas;
- requiere monitoreo, rollback y validación previa;
- nunca se usa para experimentos directos.

## 3. Variables por entorno

Cada entorno debe tener configuración explícita:

```text
.env.example       # documentación sin secretos
.env.local         # local, gitignored
# development/staging/production administrados por la plataforma
```

- El frontend solo recibe variables públicas.
- Los secretos reales viven en el gestor de secretos de la plataforma.
- Ningún entorno improvisa configuración dentro del código.
- Una variable ausente debe fallar claramente o usar un valor seguro documentado.

## 4. Llaves SSH

- Cada persona genera sus propias llaves; nunca se comparten llaves privadas.
- La llave privada permanece en el equipo del usuario.
- Solo la llave pública se registra en servicios.
- Usa passphrase cuando sea posible.
- No copies llaves privadas al repositorio, documentación, tickets o chat.
- No ejecutes búsquedas de llaves existentes en el equipo del usuario.
- Si una llave se expone, debe revocarse y rotarse.
- Un agente no debe crear, mover, borrar o leer llaves SSH salvo solicitud explícita del usuario.

## 5. Control de versiones con Git

El proyecto debe mantener un historial legible y reversible.

- Realiza commits pequeños y coherentes.
- Cada commit debe compilar o explicar por qué no.
- No mezcles cambios no relacionados.
- No commits de archivos generados innecesarios ni secretos.
- No uses force-push en ramas compartidas.
- No reescribas historial compartido.
- No borres ramas ajenas sin autorización.
- Revisa `git status` y `git diff` antes de commitear.

## 6. Modelo de ramas obligatorio

### `main` — producción

- contiene código estable y desplegable;
- no recibe commits directos de desarrollo habitual;
- se actualiza mediante merges controlados, releases o hotfixes;
- debe estar protegida cuando exista repositorio remoto.

### `develop` — desarrollo

- recibe trabajo funcional integrado;
- debe mantenerse compilable;
- sirve como base para nuevas ramas;
- no debe recibir commits descuidados directos.

### Ramas de trabajo

```text
feature/nombre-corto       # nueva funcionalidad
fix/nombre-corto           # corrección
release/vX.Y.Z             # estabilización de versión
hotfix/descripcion-corta   # corrección urgente desde main
```

Ejemplos:

```text
feature/keyboard-prototype
feature/offline-progress
fix/combo-reset
fix/mobile-overflow
release/v0.1.0
hotfix/critical-save-corruption
```

## 7. Flujo recomendado

```text
develop
  └── feature/mi-cambio
        → pull request hacia develop

develop estable
  └── release/vX.Y.Z
        → merge hacia main
        → merge de regreso hacia develop

main crítico
  └── hotfix/correccion
        → merge hacia main
        → merge hacia develop
```

No trabajes directamente sobre `main` salvo instrucción explícita del usuario.

## 8. Regla de commits

Usa Conventional Commits:

```text
<tipo>(<alcance opcional>): <descripción breve>
```

Tipos principales:

- `feat`: nueva funcionalidad;
- `fix`: corrección de bug;
- `refactor`: cambio interno sin alterar comportamiento;
- `test`: pruebas nuevas o actualizadas;
- `docs`: documentación;
- `style`: formato sin cambio lógico;
- `chore`: mantenimiento, configuración o dependencias;
- `perf`: mejora de rendimiento;
- `build`: sistema de build;
- `ci`: integración continua.

Ejemplos válidos:

```text
feat(keyboard): add manual tap combo multiplier
fix(progression): correct xp threshold calculation
test(e2e): cover first session tap flow
docs(architecture): define service boundaries
chore(deps): pin vite and react versions
```

Reglas de mensaje:

- minúsculas después del tipo;
- descripción en imperativo o infinitivo consistente;
- asunto sin punto final;
- asunto recomendado de máximo 72 caracteres;
- el cuerpo explica el porqué cuando no es evidente;
- menciona breaking changes explícitamente.

## 9. Pull requests

Todo cambio relevante debe poder explicarse en un PR:

- objetivo claro;
- alcance y archivos principales;
- pruebas ejecutadas;
- capturas cuando cambia UI;
- riesgos o decisiones pendientes;
- variables de entorno nuevas documentadas;
- migraciones o cambios de esquema indicados;
- confirmación de que no contiene secretos.

Un agente no debe aprobarse a sí mismo cuando exista revisión humana requerida.

## 10. Versionado y releases

Usa versionado semántico:

```text
MAJOR.MINOR.PATCH
```

- `MAJOR`: ruptura de compatibilidad;
- `MINOR`: funcionalidad compatible;
- `PATCH`: correcciones.

Ejemplo inicial: `v0.1.0 — prototipo visual inicial`.

No crees tags ni releases sin autorización del usuario.

## 11. Protección de ramas

Cuando exista repositorio remoto, recomienda o exige según permisos:

- protección de `main`;
- protección razonable de `develop`;
- revisiones antes de merge;
- checks obligatorios de build/test;
- bloqueo de force-push;
- bloqueo de commits directos a ramas protegidas.

No modifiques estas configuraciones sin permiso explícito.

## 12. Despliegue y rollback

Antes de cualquier despliegue debe existir respuesta a:

- qué versión se despliega;
- desde qué rama/commit;
- qué variables usa;
- cómo se valida;
- cómo se revierte;
- qué datos podrían verse afectados.

Un despliegue incluye validación posterior y plan de rollback, no solo subir archivos.

## 13. Artefactos móviles futuros

Cuando Capacitor esté activo:

- Android e iOS tendrán procesos de firma separados;
- las claves de firma son secretos de alto riesgo;
- no se guardan en el repositorio;
- los builds de tienda requieren control de versión, notas y validación;
- compras y anuncios deben probarse en sandbox antes de producción.

## 14. Operaciones prohibidas sin autorización explícita

Un agente no debe ejecutar sin confirmación específica:

- push a remoto;
- force-push;
- borrar ramas;
- reescribir historial;
- publicar releases;
- modificar DNS o hosting;
- crear o borrar recursos cloud;
- cambiar certificados;
- configurar llaves de firma;
- modificar protección de ramas;
- ejecutar despliegues productivos.

## 15. Conocimiento mínimo antes de entregar

Todo agente debe poder responder:

- ¿en qué rama estoy?
- ¿qué archivos modifiqué?
- ¿el proyecto compila?
- ¿qué pruebas ejecuté?
- ¿mi cambio pertenece a desarrollo o producción?
- ¿introduje una variable de entorno nueva?
- ¿necesita revisión de seguridad?
- ¿puede revertirse fácilmente?

Si no puede responder estas preguntas, la tarea no está lista para entregarse.
