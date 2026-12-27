# preparatorIA

Web app educativa de finanzas personales para estudiantes de preparatoria. La web app (React + Material UI) consume la API del core service (NestJS), que guarda todo en PostgreSQL (Neon) a través de Hasura. El navegador solo conserva la sesión (access token JWT en `sessionStorage`); los datos de negocio no se guardan en `localStorage`.

Arquitectura: React + Material UI → NestJS (core service) → Hasura → PostgreSQL/Neon.

## Requisitos

- Node.js LTS (probado con 22.22) y pnpm (probado con 10.28).
- Docker Desktop y Hasura CLI v2.51.6 para levantar Hasura y aplicar migraciones.
- Librerías principales: React 19, TypeScript 5.9, Vite 8, Material UI 9, React Router 7 (modo declarativo) y Vitest 5 + Testing Library.

## Puesta en marcha

1. Instala las dependencias:

   ```bash
   pnpm install
   ```

2. Copia `.env.example` como `.env` y completa las variables (ver «Base de datos y Hasura»).

3. Levanta Hasura y aplica migraciones y metadata desde `infra/hasura` (ver «Base de datos y Hasura»).

4. Arranca el core y la web app en dos terminales:

   ```bash
   pnpm dev:core
   ```

   ```bash
   pnpm dev
   ```

La web app llama por defecto a `http://localhost:3000/api`. Si el core está en otra URL, define `VITE_API_URL` en `apps/web-app/.env` (hay una plantilla en `apps/web-app/.env.example`).

Todo el recorrido usa el core y Neon: registro, autorización del acudiente, inicio y cierre de sesión, "Mi personaje", el reto y el resultado. La sesión se guarda en `sessionStorage`: dura hasta cerrar la pestaña o hasta que vence el token.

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

La web app se publica en Vercel. Al conectar el repositorio, configura como directorio raíz `apps/web-app`; `apps/web-app/vercel.json` ya define el comando (`pnpm build`), la salida (`dist`) y que todas las rutas respondan con `index.html`. Define `VITE_API_URL` con la URL pública del core service y agrega el dominio de la web a `CORS_ORIGEN` del core.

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
| `POST /api/auth/logout`                    | E05      | Cierra la sesión (requiere `Authorization: Bearer <token>`)                                                          |
| `GET /api/personaje`                       | E06      | Personaje del estudiante de la sesión: salario, billetera (calculada con los movimientos), nivel, XP y estado del reto |
| `PATCH /api/personaje`                     | E07      | Marca el aviso de dinero de práctica como visto                                                                        |
| `POST /api/retos/distribuir-salario/reparto` | E08 | Guarda el reparto (ENVIADO) y lo calcula en una transacción: puntaje, XP y movimientos (CALCULADO)                      |
| `POST /api/retos/distribuir-salario/reparto/calculo` | E09 | Reintenta el cálculo de un reparto que quedó ENVIADO                                                       |
| `GET /api/retos/distribuir-salario/resultado` | E10 | Resultado: puntaje, reparto con porcentajes, retroalimentación, movimientos y personaje                              |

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

   Crea un estudiante autorizado (`usuario@ejemplo.test`) con el reto completado: reparto de ejemplo, puntaje 60, 60 XP, nivel 1, seis movimientos y billetera en $0. La contraseña del seed es un marcador de posición y no permite iniciar sesión; para recorrer la app crea una cuenta desde `/registro`.

| Carpeta                    | Contenido                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `infra/hasura/migrations/` | SQL versionado: las 6 tablas del modelo (usuarios, autorizaciones, personajes, repartos, reparto_montos y movimientos) y el nivel calculado por la base |
| `infra/hasura/metadata/`   | Configuración de Hasura: tablas rastreadas y relaciones                                                                |
| `infra/hasura/seeds/`      | Datos de demostración                                                                                                  |

## Rutas

`/ingresar`, `/registro`, `/autorizacion/:token`, `/app`, `/app/retos/distribuir-salario` y `/app/resultado`.

## Cuenta de prueba

No hay cuentas precargadas en la web app: las cuentas se crean en `/registro` y se guardan en Neon.

- **Registro de un menor:** como todavía no se envía correo real, la pantalla «Esperando autorización» muestra el enlace «Abrir el enlace del acudiente (simulado)», que lleva a `/autorizacion/:token`. El acudiente autoriza o rechaza una sola vez.
- Usa siempre datos ficticios.

## Qué es provisional

- **El cálculo del puntaje y los mensajes**: los umbrales están en `apps/core-service/src/dominio/reto.ts`. Con el reparto de ejemplo ($450.000 / $300.000 / $120.000 / $200.000 / $130.000) da 60 puntos y +60 XP.
- **El envío de correo al acudiente**: no hay servicio de correo; el enlace de autorización se muestra en pantalla.

## Estructura

```
preparatoria/
  apps/
    web-app/
      src/dominio/        dinero, reparto, edad y tipos compartidos
      src/services/       api-client, http-adapter y errores
      src/components/
      src/features/
      src/app/
      .env.example        plantilla de VITE_API_URL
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
