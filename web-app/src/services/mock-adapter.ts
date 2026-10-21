import * as dom from "../dominio/cuentas";
import type { Entradas } from "../dominio/reparto";
import type { ApiClient } from "./api-client";
import { guardarDatos, leerDatos } from "./almacen";
import { ErrorApi, type CodigoApi } from "./errores";
import { T } from "../textos";

function latencia(): number {
  const v = import.meta.env.VITE_MOCK_LATENCY;
  if (v === "off") return 0;
  if (v && !Number.isNaN(Number(v))) return Number(v);
  return 400 + Math.random() * 500;
}
const esperar = () => new Promise<void>((r) => setTimeout(r, latencia()));

const aleatorio = (n: number) => {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};
const contexto = (): dom.Contexto => ({
  ahora: new Date(),
  nuevoId: () => `u-${aleatorio(6)}`,
  nuevoToken: () => aleatorio(16),
});

async function hashContrasena(contrasena: string): Promise<string> {
  const entrada = `preparatoria-proto:${contrasena}`;
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(entrada),
    );
    return Array.from(new Uint8Array(buf), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
  }
  let h = 5381;
  for (const ch of entrada) h = ((h << 5) + h + ch.charCodeAt(0)) | 0;
  return `demo-${(h >>> 0).toString(16)}`;
}

export const CUENTA_PRUEBA = {
  nombre: "Camila",
  correo: "estudiante.prueba@ejemplo.test",
  contrasena: "prueba-2026",
} as const;

async function sembrarCuentaPrueba(): Promise<void> {
  const datos = leerDatos();
  if (datos.cuentas.some((c) => c.correo === CUENTA_PRUEBA.correo)) return;
  const hoy = new Date();
  const nacimiento = `${hoy.getFullYear() - 16}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(Math.min(hoy.getDate(), 28)).padStart(2, "0")}`;
  const r = dom.registrar(
    datos,
    {
      nombre: CUENTA_PRUEBA.nombre,
      correo: CUENTA_PRUEBA.correo,
      contrasenaHash: await hashContrasena(CUENTA_PRUEBA.contrasena),
      contrasenaLargo: CUENTA_PRUEBA.contrasena.length,
      fechaNacimiento: nacimiento,
      correoAcudiente: "acudiente.prueba@ejemplo.test",
      consentimiento: true,
    },
    contexto(),
  );
  guardarDatos(
    r.cuenta.token
      ? dom.decidirAutorizacion(r.datos, r.cuenta.token, "aprobar", hoy).datos
      : r.datos,
  );
}
let siembra: Promise<void> | null = null;
const cuentaPruebaLista = () =>
  (siembra ??= sembrarCuentaPrueba().catch(() => undefined));

function aErrorApi(e: unknown): ErrorApi {
  if (e instanceof dom.ErrorDominio)
    return new ErrorApi(e.codigo as CodigoApi, e.message, e.campos);
  if (e instanceof ErrorApi) return e;
  return new ErrorApi("FALLA_SERVICIO", T.general.errorInesperado);
}

async function operacion<R>(fn: () => R | Promise<R>): Promise<R> {
  await cuentaPruebaLista();
  await esperar();
  try {
    return await fn();
  } catch (e) {
    throw aErrorApi(e);
  }
}

export const adaptadorMock: ApiClient = {
  registrar: (d) =>
    operacion(async () => {
      const hash = await hashContrasena(d.contrasena);
      const r = dom.registrar(
        leerDatos(),
        {
          nombre: d.nombre,
          correo: d.correo,
          contrasenaHash: hash,
          contrasenaLargo: d.contrasena.length,
          fechaNacimiento: d.fechaNacimiento,
          correoAcudiente: d.correoAcudiente,
          consentimiento: d.consentimiento,
        },
        contexto(),
      );
      guardarDatos(r.datos);
      if (!r.requiereAcudiente)
        guardarDatos({ ...r.datos, sesion: r.cuenta.id });
      return {
        estado:
          r.cuenta.autorizacion === "pendiente"
            ? ("pendiente" as const)
            : ("aprobada" as const),
        requiereAcudiente: r.requiereAcudiente,
        enlaceAcudiente:
          r.requiereAcudiente && r.cuenta.token
            ? `/autorizacion/${r.cuenta.token}`
            : undefined,
      };
    }),

  iniciarSesion: (correo, contrasena) =>
    operacion(async () => {
      const hash = await hashContrasena(contrasena);
      const r = dom.iniciarSesion(leerDatos(), correo, hash);
      guardarDatos(r.datos);
      return { nombre: r.cuenta.nombre };
    }),

  cerrarSesion: () =>
    operacion(() => {
      guardarDatos(dom.cerrarSesion(leerDatos()));
    }),

  haySesion: async () => {
    try {
      dom.cuentaActiva(leerDatos());
      return true;
    } catch {
      return false;
    }
  },

  consultarAutorizacion: (token) =>
    operacion(() => ({
      nombreEstudiante: dom.buscarPorToken(leerDatos(), token).nombre,
    })),

  decidirAutorizacion: (token, decision) =>
    operacion(() => {
      const r = dom.decidirAutorizacion(
        leerDatos(),
        token,
        decision,
        new Date(),
      );
      guardarDatos(r.datos);
      return { nombreEstudiante: r.cuenta.nombre, decision };
    }),

  obtenerPersonaje: () => operacion(() => dom.obtenerPersonaje(leerDatos())),

  marcarAvisoPracticaVisto: () =>
    operacion(() => {
      guardarDatos(dom.marcarAvisoVisto(leerDatos()));
    }),

  obtenerBorrador: async () => {
    try {
      const d = leerDatos();
      const c = dom.cuentaActiva(d);
      return d.progresos[c.id]?.borrador ?? null;
    } catch {
      return null;
    }
  },

  enviarReparto: (entradas: Entradas) =>
    operacion(() => {
      let datos = leerDatos();
      datos = dom.guardarBorrador(datos, entradas);
      guardarDatos(datos);
      const r = dom.enviarReparto(datos, entradas, new Date());
      guardarDatos(r.datos);
      return {
        resultado: r.resultado,
        personaje: dom.obtenerPersonaje(r.datos),
      };
    }),

  obtenerResultado: () => operacion(() => dom.obtenerResultado(leerDatos())),
};
