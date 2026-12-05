import type { ApiClient, Personaje, Resultado, VistaResultado } from "./api-client";
import { ErrorApi, type CodigoApi } from "./errores";
import { CATEGORIAS, leerMonto, type Categoria } from "../dominio/dinero";
import type { Movimiento } from "../dominio/progreso";
import type { Entradas, Montos } from "../dominio/reparto";
import { T } from "../textos";

const URL_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";
const TIEMPO_LIMITE_MS = 15000;
const CLAVE_SESION = "preparatoria.sesion";

type Sesion = { accessToken: string; expiraEn: string };
type ErrorCore = { codigo?: string; mensaje?: string; detalles?: { campo: string; mensaje: string }[] };

const CODIGOS: Record<string, CodigoApi> = {
  DATOS_INVALIDOS: "DATOS_INVALIDOS",
  CORREO_EN_USO: "CORREO_EN_USO",
  CREDENCIALES_INCORRECTAS: "CREDENCIALES",
  AUTORIZACION_NO_APROBADA: "AUTORIZACION_PENDIENTE",
  ENLACE_NO_VALIDO: "TOKEN_INVALIDO",
  SESION_NO_VALIDA: "NO_AUTENTICADO",
  RETO_YA_COMPLETADO: "RETO_COMPLETADO",
  REPARTO_NO_CUADRA: "REPARTO_INCORRECTO",
};

type CategoriaCore = Uppercase<Categoria>;
type ResultadoCore = {
  completado: boolean;
  estado: "SIN_REPARTO" | "ENVIADO" | "CALCULADO";
  puntaje?: number;
  xpGanado?: number;
  enviadoEn?: string;
  reparto: { categoria: CategoriaCore; monto: number }[];
  retroalimentacion?: { tipo: "BIEN" | "MEJORA"; mensaje: string }[];
  movimientos: { fecha: string; tipo: "INGRESO" | "GASTO"; categoria: CategoriaCore | "SALARIO"; descripcion: string; monto: number }[];
  personaje: { salarioSimulado: number };
};

const aMontos = (reparto: ResultadoCore["reparto"]) =>
  Object.fromEntries(reparto.map((r) => [r.categoria.toLowerCase(), r.monto])) as Montos;

function aResultado(r: ResultadoCore): Resultado | null {
  if (!r.completado) return null;
  return {
    puntaje: r.puntaje ?? 0,
    xpGanado: r.xpGanado ?? 0,
    montos: aMontos(r.reparto),
    retro: (r.retroalimentacion ?? []).map((x) => ({ tipo: x.tipo === "BIEN" ? "bien" : "mejora", texto: x.mensaje })),
    enviadoEn: r.enviadoEn ?? new Date().toISOString(),
  };
}

const aMovimientos = (r: ResultadoCore): Movimiento[] =>
  r.movimientos.map((m, i) => ({
    id: `mov-${i}`,
    fecha: m.fecha,
    descripcion: m.descripcion,
    monto: m.tipo === "INGRESO" ? m.monto : -m.monto,
    categoria: m.categoria === "SALARIO" ? undefined : (m.categoria.toLowerCase() as Categoria),
  }));

const CAMPOS: Record<string, string> = { aceptaTratamientoDatos: "consentimiento" };

function leerSesion(): Sesion | null {
  try {
    const sesion = JSON.parse(sessionStorage.getItem(CLAVE_SESION) ?? "null") as Sesion | null;
    return sesion && Date.parse(sesion.expiraEn) > Date.now() ? sesion : null;
  } catch {
    return null;
  }
}

function guardarSesion(sesion: Sesion | null) {
  try {
    if (sesion) sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    else sessionStorage.removeItem(CLAVE_SESION);
  } catch {
    /* el navegador no permite guardar */
  }
}

class ErrorDelCore extends ErrorApi {
  constructor(
    public codigoCore: string,
    codigo: CodigoApi,
    mensaje: string,
    campos?: Record<string, string>,
  ) {
    super(codigo, mensaje, campos);
  }
}

function aErrorApi(estado: number, cuerpo: ErrorCore): ErrorApi {
  const codigo = CODIGOS[cuerpo.codigo ?? ""] ?? "FALLA_SERVICIO";
  const mensaje = codigo === "FALLA_SERVICIO" ? T.general.errorInesperado : (cuerpo.mensaje ?? T.general.errorInesperado);
  let campos: Record<string, string> | undefined;
  if (cuerpo.detalles?.length) {
    campos = Object.fromEntries(cuerpo.detalles.map((d) => [CAMPOS[d.campo] ?? d.campo, d.mensaje]));
  } else if (codigo === "CORREO_EN_USO") {
    campos = { correo: mensaje };
  }
  if (estado === 401) guardarSesion(null);
  return new ErrorDelCore(cuerpo.codigo ?? "", codigo, mensaje, campos);
}

async function pedir<R>(metodo: string, ruta: string, cuerpo?: unknown, conSesion = false): Promise<R> {
  const encabezados: Record<string, string> = {};
  if (cuerpo !== undefined) encabezados["Content-Type"] = "application/json";
  if (conSesion) {
    const sesion = leerSesion();
    if (!sesion) throw new ErrorApi("NO_AUTENTICADO", "Inicia sesión para continuar.");
    encabezados.Authorization = `Bearer ${sesion.accessToken}`;
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(URL_BASE + ruta, {
      method: metodo,
      headers: encabezados,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(TIEMPO_LIMITE_MS),
    });
  } catch {
    throw new ErrorApi("FALLA_SERVICIO", T.general.errorInesperado);
  }

  if (respuesta.status === 204) return undefined as R;
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw aErrorApi(respuesta.status, datos as ErrorCore);
  return datos as R;
}

export const adaptadorHttp: ApiClient = {
  async registrar(d) {
    const r = await pedir<{ estadoAutorizacion: "PENDIENTE" | "NO_REQUERIDA"; enlaceAutorizacion?: string }>(
      "POST",
      "/auth/registro",
      {
        nombre: d.nombre,
        correo: d.correo,
        contrasena: d.contrasena,
        fechaNacimiento: d.fechaNacimiento,
        correoAcudiente: d.correoAcudiente,
        aceptaTratamientoDatos: d.consentimiento,
      },
    );
    if (r.estadoAutorizacion === "PENDIENTE") {
      return { estado: "pendiente", requiereAcudiente: true, enlaceAcudiente: r.enlaceAutorizacion };
    }
    await adaptadorHttp.iniciarSesion(d.correo, d.contrasena);
    return { estado: "aprobada", requiereAcudiente: false };
  },

  async iniciarSesion(correo, contrasena) {
    const r = await pedir<Sesion & { usuario: { nombre: string } }>("POST", "/auth/login", { correo, contrasena });
    guardarSesion({ accessToken: r.accessToken, expiraEn: r.expiraEn });
    return { nombre: r.usuario.nombre };
  },

  async cerrarSesion() {
    try {
      if (leerSesion()) await pedir<void>("POST", "/auth/logout", undefined, true);
    } catch {
      /* la sesión se cierra en el navegador aunque el servidor no responda */
    } finally {
      guardarSesion(null);
    }
  },

  haySesion: async () => leerSesion() !== null,

  consultarAutorizacion: (token) =>
    pedir<{ nombreEstudiante: string }>("GET", `/autorizaciones/${encodeURIComponent(token)}`),

  async decidirAutorizacion(token, decision) {
    const r = await pedir<{ nombreEstudiante: string }>(
      "POST",
      `/autorizaciones/${encodeURIComponent(token)}/decision`,
      { decision: decision === "aprobar" ? "APROBAR" : "RECHAZAR" },
    );
    return { nombreEstudiante: r.nombreEstudiante, decision };
  },

  async obtenerPersonaje() {
    const p = await pedir<Omit<Personaje, "salario"> & { salarioSimulado: number }>("GET", "/personaje", undefined, true);
    return {
      nombre: p.nombre,
      salario: p.salarioSimulado,
      billetera: p.billetera,
      nivel: p.nivel,
      xp: p.xp,
      xpEnNivel: p.xpEnNivel,
      retoCompletado: p.retoCompletado,
      avisoPracticaVisto: p.avisoPracticaVisto,
    };
  },

  marcarAvisoPracticaVisto: () => pedir<void>("PATCH", "/personaje", { avisoPracticaVisto: true }, true),

  async obtenerBorrador() {
    const r = await pedir<ResultadoCore>("GET", "/retos/distribuir-salario/resultado", undefined, true);
    if (r.estado !== "ENVIADO") return null;
    const montos = aMontos(r.reparto);
    return Object.fromEntries(CATEGORIAS.map((c) => [c, String(montos[c])])) as Entradas;
  },

  async enviarReparto(entradas) {
    const montos = Object.fromEntries(
      CATEGORIAS.map((c) => {
        const lectura = leerMonto(entradas[c]);
        return [c, lectura.ok ? lectura.valor : entradas[c]];
      }),
    );
    let r: ResultadoCore;
    try {
      r = await pedir<ResultadoCore>("POST", "/retos/distribuir-salario/reparto", { montos }, true);
    } catch (e) {
      if (!(e instanceof ErrorDelCore) || e.codigoCore !== "CALCULO_PENDIENTE") throw e;
      r = await pedir<ResultadoCore>("POST", "/retos/distribuir-salario/reparto/calculo", undefined, true);
    }
    const resultado = aResultado(r);
    if (!resultado) throw new ErrorApi("FALLA_SERVICIO", T.reto.falla);
    return { resultado, personaje: await adaptadorHttp.obtenerPersonaje() };
  },

  async obtenerResultado(): Promise<VistaResultado> {
    const r = await pedir<ResultadoCore>("GET", "/retos/distribuir-salario/resultado", undefined, true);
    return { resultado: aResultado(r), movimientos: aMovimientos(r), salario: r.personaje.salarioSimulado };
  },
};
