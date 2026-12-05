# preparatorIA

Prototipo de la web app de preparatorIA hecho para una prueba de usabilidad con una persona real. **No hay servidor** el `api-client` responde con un adaptador simulado que guarda los datos en el navegador (`localStorage`).

Arquitectura objetivo: React + Material UI → NestJS (core service) → Hasura → PostgreSQL/Neon. Hoy existen la web app y la base de datos con Hasura; el core service está pendiente.

## Requisitos

- Node.js LTS (probado con 22.22) y pnpm (probado con 10.28).
- Librerías principales: React 19, TypeScript 5.9, Vite 8, Material UI 9, React Router 7 (modo declarativo) y Vitest 5 + Testing Library.

## Instalar y ejecutar

```bash
pnpm install
pnpm dev
pnpm dev:http
```

Con `pnpm dev:http`, todo el recorrido usa el core y Neon: registro, autorización del acudiente, inicio y cierre de sesión, "Mi personaje", el reto y el resultado. La sesión se guarda en `sessionStorage`: dura hasta cerrar la pestaña o hasta que vence el token.

## Pruebas y calidad

```bash
pnpm lint
pnpm typecheck
pnpm test
```

## Construir y ver el resultado final

```bash
pnpm build
pnpm preview
```

El prototipo se publica en Vercel. Al conectar el repositorio, configura como directorio raíz `apps/web-app`; `apps/web-app/vercel.json` ya define el comando (`pnpm build`), la salida (`dist`) y que todas las rutas respondan con `index.html`.

## Core service (NestJS)

API del backend en `apps/core-service` (NestJS 12). Todas las rutas empiezan con `/api`. Lee su configuración del `.env` de la raíz (`HASURA_GRAPHQL_URL`, `HASURA_GRAPHQL_ADMIN_SECRET`, `JWT_SECRETO`, `CORS_ORIGEN` y `PORT`) y no arranca si falta alguna. Solo acepta llamadas desde el navegador de las páginas listadas en `CORS_ORIGEN`.

```bash
pnpm dev:core
pnpm build:core
pnpm start:core
```

| Endpoint                                   | Contrato | Qué hace                                                                                                               |
| ------------------------------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| `GET /api/health`                          | —        | Estado del core, Hasura y Neon                                                                                         |
| `POST /api/auth/registro`                  | E01      | Crea el usuario y su personaje; si es menor, la autorización PENDIENTE y el enlace de prueba                           |
| `GET /api/autorizaciones/:token`           | E02      | El acudiente ve la solicitud (solo el primer nombre del estudiante)                                                    |
| `POST /api/autorizaciones/:token/decision` | E03      | El acudiente aprueba o rechaza; el enlace sirve una sola vez                                                           |
| `POST /api/auth/login`                     | E04      | Verifica la contraseña y la autorización y entrega el token de sesión                                                  |
| `POST /api/auth/logout`                    | E05      | Cierra la sesión (requiere `Authorization: Bearer <token>`)                                                            |
| `GET /api/personaje`                       | E06      | Personaje del estudiante de la sesión: salario, billetera (calculada con los movimientos), nivel, XP y estado del reto |
| `PATCH /api/personaje`                     | E07      | Marca el aviso de dinero de práctica como visto                                                                        |
| `POST /api/retos/distribuir-salario/reparto` | E08 | Guarda el reparto (ENVIADO) y lo calcula en una transacción: puntaje, XP y movimientos (CALCULADO) |
| `POST /api/retos/distribuir-salario/reparto/calculo` | E09 | Reintenta el cálculo de un reparto que quedó ENVIADO |
| `GET /api/retos/distribuir-salario/resultado` | E10 | Resultado: puntaje, reparto con porcentajes, retroalimentación, movimientos y personaje |

**Decisión sobre la sesión (Semana 06):** el login entrega un _access token_ JWT firmado con `JWT_SECRETO`, que dura 2 horas y solo contiene el id y el rol. La web app lo envía en `Authorization: Bearer <token>`. Por ahora no hay _refresh token_: al cerrar sesión la web app descarta el token, pero un token ya emitido sigue siendo válido hasta vencer. Agregar un _refresh token_ rotatorio en cookie HttpOnly queda como mejora.

Los errores responden `{ codigo, mensaje, detalles? }` con los códigos HTTP de la Semana 04 (400, 409, 500…).

## Base de datos y Hasura

PostgreSQL vive en Neon. Hasura GraphQL Engine v2.51.6 corre en Docker y se conecta a Neon. Requiere Docker Desktop y [Hasura CLI v2.51.6](https://github.com/hasura/graphql-engine/releases/tag/v2.51.6).

1. Copia `.env.example` como `.env` y completa la cadena de conexión **directa** de Neon (sin `-pooler`) y una clave privada para Hasura. El `.env` nunca se sube a Git.
2. Levanta Hasura (consola en http://localhost:8080, pide la clave privada):

   ```bash
   docker compose up -d
   ```

3. Aplica las migraciones y la metadata desde `infra/hasura`:

   ```bash
   cd infra/hasura
   hasura migrate apply --database-name default --envfile ../../.env
   hasura metadata apply --envfile ../../.env
   ```

4. (Opcional) Carga los datos de demostración, con las tablas vacías:

   ```bash
   hasura seed apply --database-name default --envfile ../../.env
   ```

   Crea un estudiante autorizado (`usuario@ejemplo.test`) con el reto completado: reparto de ejemplo, puntaje 60, 60 XP, nivel 1, seis movimientos y billetera en $0.

| Carpeta                    | Contenido                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `infra/hasura/migrations/` | SQL versionado: las 6 tablas del modelo (usuarios, autorizaciones, personajes, repartos, reparto_montos y movimientos) y el nivel calculado por la base |
| `infra/hasura/metadata/`   | Configuración de Hasura: tablas rastreadas y relaciones                                                                |
| `infra/hasura/seeds/`      | Datos de demostración                                                                                                  |

## Rutas

`/ingresar`, `/registro`, `/autorizacion/:token`, `/app`, `/app/retos/distribuir-salario` y `/app/resultado`.

## Usuario de prueba

El prototipo trae precargada esta cuenta: un estudiante con la autorización del acudiente ya aprobada, en estado inicial (billetera $0, nivel 1, 0 XP).

| Correo                           | Contraseña    |
| -------------------------------- | ------------- |
| `estudiante.prueba@ejemplo.test` | `prueba-2026` |

- **Empezar de nuevo:** los datos viven solo en el navegador. Abre el enlace en una ventana de incógnito o borra los datos del sitio, y la cuenta vuelve a su estado inicial.
- **Registro de un menor:** como no hay correo real, la pantalla «Esperando autorización» muestra el enlace «Abrir el enlace del acudiente (simulado)», que lleva a `/autorizacion/:token`.

Usa siempre datos ficticios.

## Qué es provisional

- **El cálculo del puntaje y los mensajes** (umbrales en `src/dominio/puntaje.ts`). Con el reparto de ejemplo ($450.000 / $300.000 / $120.000 / $200.000 / $130.000) da 60 puntos y +60 XP.
- La seguridad del adaptador simulado (hash en el navegador) es solo de demostración.

## Estructura

```
preparatoria/
  apps/
    web-app/
      src/dominio/
      src/services/
      src/components/
      src/features/
      src/app/
    core-service/
      src/auth/       registro, login, logout y el guard de sesión
      src/autorizaciones/  solicitud y decisión del acudiente
      src/comun/      formato de errores y validación de datos de entrada
      src/config/     lectura y validación del .env
      src/dominio/    reglas puras: edad, validación del reparto, puntaje, XP y movimientos
      src/hasura/     HasuraService: cliente GraphQL privado hacia Hasura
      src/personaje/  ver mi personaje y marcar el aviso de práctica
      src/retos/      reto "Distribuye tu primer salario": enviar, reintentar y resultado
      src/salud/      GET /api/health: revisa el core, Hasura y Neon
  infra/hasura/       migraciones SQL, metadata y seeds de Hasura
  docker-compose.yml  Hasura local conectado a Neon
```
