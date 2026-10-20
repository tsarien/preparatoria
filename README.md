# preparatorIA — Prototipo navegable

Prototipo de la web app de preparatorIA hecho para una prueba de usabilidad con una persona real. **No hay servidor**: el `api-client` responde con un adaptador simulado que guarda los datos en el navegador (`localStorage`).

Arquitectura objetivo: React + Material UI → NestJS (core service) → Hasura → PostgreSQL/Neon. Hoy solo existe la web app.

## Estado de esta versión

- Reto **Distribuye tu primer salario** (`/app/retos/distribuir-salario`): repartir $1.200.000 entre Vivienda, Comida, Transporte, Ahorro y Ocio.
- Medidor en vivo de lo repartido («Faltan» o «Sobran») y porcentaje por categoría.
- Validación de los montos (vacío, negativo, decimal) y del total, con un mensaje que dice cuánto quitar o agregar.
- Aviso de dinero de práctica la primera vez que se abre el reto.
- Cálculo del **puntaje** y de la **XP** al enviar; la barra de sesión se actualiza.
- El reto se completa una sola vez: reenviarlo no vuelve a sumar XP.

**Próximo paso:** la pantalla de resultado con la retroalimentación y los movimientos.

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

`/ingresar`, `/registro`, `/autorizacion/:token`, `/app` y `/app/retos/distribuir-salario`.

## Usuario de prueba

El prototipo trae precargada esta cuenta: un estudiante con la autorización del acudiente ya aprobada, en estado inicial (billetera $0, nivel 1, 0 XP).

| Correo                           | Contraseña    |
| -------------------------------- | ------------- |
| `estudiante.prueba@ejemplo.test` | `prueba-2026` |

- **Empezar de nuevo:** los datos viven solo en el navegador. Abre el enlace en una ventana de incógnito o borra los datos del sitio, y la cuenta vuelve a su estado inicial.
- **Si algo no carga** y ya habías usado el prototipo en este navegador, borra los datos del sitio: el formato de los datos guardados cambió en esta versión.
- **Registro de un menor:** como no hay correo real, la pantalla «Esperando autorización» muestra el enlace «Abrir el enlace del acudiente (simulado)», que lleva a `/autorizacion/:token`.

Usa siempre datos ficticios.

## Qué es provisional

- **El cálculo del puntaje y los mensajes** (umbrales en `src/dominio/puntaje.ts`). Con el reparto de ejemplo ($450.000 / $300.000 / $120.000 / $200.000 / $130.000) da 60 puntos y +60 XP.
- La seguridad del adaptador simulado (hash en el navegador) es solo de demostración.

## Estructura

```
preparatoria/web-app/
  src/dominio/      reglas del MVP, sin React
  src/services/     api-client, adaptador simulado y adaptador http
  src/components/   componentes propios sobre Material UI
  src/features/     una carpeta por pantalla o flujo
  src/app/          rutas, layouts y guardas
  src/theme/        colores y tema de Material UI
```
