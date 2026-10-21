# preparatorIA — Prototipo navegable

Prototipo de la web app de preparatorIA hecho para una prueba de usabilidad con una persona real. **No hay servidor** el `api-client` responde con un adaptador simulado que guarda los datos en el navegador (`localStorage`).

Arquitectura objetivo: React + Material UI → NestJS (core service) → Hasura → PostgreSQL/Neon. Hoy solo existe la web app.

## Estado de esta versión

- Pantalla **Tu resultado** (`/app/resultado`): puntaje, XP ganada, tabla del reparto, retroalimentación y movimientos.
- Movimientos del salario (ingreso y un gasto por categoría) y billetera actualizada.
- Enlace «Mi resultado» en la barra de sesión y botón «Ver mi resultado» en el panel cuando el reto está completo.
- Si el cálculo falla, el reparto queda guardado y se puede reintentar.
- Al volver a abrir un reto completado, se ven los montos que se enviaron.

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

`/ingresar`, `/registro`, `/autorizacion/:token`, `/app`, `/app/retos/distribuir-salario` y `/app/resultado`.

## Usuario de prueba

El prototipo trae precargada esta cuenta: un estudiante con la autorización del acudiente ya aprobada, en estado inicial (billetera $0, nivel 1, 0 XP).

| Correo                           | Contraseña    |
| -------------------------------- | ------------- |
| `estudiante.prueba@ejemplo.test` | `prueba-2026` |

- **Empezar de nuevo:** los datos viven solo en el navegador. Abre el enlace en una ventana de incógnito o borra los datos del sitio, y la cuenta vuelve a su estado inicial.
- **Si algo no carga** y ya habías usado el prototipo en este navegador, borra los datos del sitio: el formato de los datos guardados cambió en esta versión.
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
