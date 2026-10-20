# preparatorIA — Prototipo navegable

Prototipo de la web app de preparatorIA hecho para una prueba de usabilidad con una persona real. **No hay servidor** el `api-client` responde con un adaptador simulado que guarda los datos en el navegador (`localStorage`).

Arquitectura objetivo: React + Material UI → NestJS (core service) → Hasura → PostgreSQL/Neon. Hoy solo existe la web app.

## Estado de esta versión

- Registro e inicio de sesión reales contra el servicio simulado.
- Un menor de 18 años queda **esperando autorización** de su acudiente; un mayor de edad entra directo.
- Pantalla de **autorización del acudiente** (`/autorizacion/:token`): aprobar o rechazar con un enlace que sirve una sola vez.
- Rutas protegidas: sin sesión, `/app` lleva a `/ingresar`; con sesión, `/ingresar` y `/registro` llevan a `/app`.
- `/app` muestra por ahora un saludo y el botón para cerrar sesión.

## Requisitos

- Node.js LTS (probado con 22.22) y pnpm (probado con 10.28).
- Librerías principales: React 19, TypeScript 5.9, Vite 8, Material UI 9 y React Router 7 (modo declarativo).

## Instalar y ejecutar

```bash
pnpm install
pnpm dev            # http://localhost:5173
```

## Calidad

```bash
pnpm lint
pnpm typecheck
```

## Construir y ver el resultado final

```bash
pnpm build
pnpm preview        # http://localhost:4173
```

El prototipo se publica en Vercel. Al conectar el repositorio, configura como directorio raíz `web-app`; `web-app/vercel.json` ya define el comando (`pnpm build`), la salida (`dist`) y que todas las rutas respondan con `index.html`.

## Rutas

`/ingresar`, `/registro`, `/autorizacion/:token` y `/app`.

## Usuario de prueba

El prototipo trae precargada esta cuenta: un estudiante con la autorización del acudiente ya aprobada.

| Correo                           | Contraseña    |
| -------------------------------- | ------------- |
| `estudiante.prueba@ejemplo.test` | `prueba-2026` |

- **Empezar de nuevo:** los datos viven solo en el navegador. Abre el enlace en una ventana de incógnito o borra los datos del sitio.
- **Registro de un menor:** como no hay correo real, la pantalla «Esperando autorización» muestra el enlace «Abrir el enlace del acudiente (simulado)», que lleva a `/autorizacion/:token`.

Usa siempre datos ficticios.

## Estructura

```
preparatoria/web-app/
  src/dominio/
  src/services/
  src/components/
  src/features/
  src/app/
  src/theme/
```
