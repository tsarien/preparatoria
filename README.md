# preparatorIA — Prototipo navegable

Prototipo de la web app de preparatorIA hecho para una prueba de usabilidad con una persona real. Esta primera versión contiene la base del proyecto y las pantallas de acceso: inicio de sesión y registro.

Arquitectura objetivo: React + Material UI → NestJS (core service) → Hasura → PostgreSQL/Neon. Hoy solo existe la web app.

## Estado de esta versión

- Base del proyecto con Vite, React, TypeScript y Material UI.
- Tema visual de la marca (colores, fuente Nunito, botones pixel y tarjetas de cristal).
- Pantallas **Iniciar sesión** y **Crear cuenta** con validación en el navegador: campos vacíos, correo inválido, contraseña corta, fecha futura, correo del acudiente para menores de 18 años y consentimiento de datos.
- Página «No encontramos esta página» para rutas inexistentes.
- Todavía no se crean cuentas, al enviar un formulario válido aparece un aviso.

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

`/ingresar` y `/registro`. La raíz `/` lleva a `/ingresar`.

## Estructura

```
preparatoria/web-app/
  src/dominio/
  src/components/
  src/features/
  src/app/
  src/theme/
```
