import { T } from "../textos";
import { SALARIO_SIMULADO, type Categoria } from "./dinero";
import { calcularPuntaje, type Retro } from "./puntaje";
import {
  billeteraDe,
  crearMovimientos,
  nivelDe,
  xpDelReto,
  xpEnNivel,
  type Movimiento,
} from "./progreso";
import { validarReparto, type Entradas, type Montos } from "./reparto";

export type EstadoAutorizacion = "aprobada" | "pendiente" | "rechazada";

export type Cuenta = {
  id: string;
  nombre: string;
  correo: string;
  contrasenaHash: string;
  fechaNacimiento: string;
  correoAcudiente: string | null;
  consentimiento: boolean;
  autorizacion: EstadoAutorizacion;
  token: string | null;
  tokenUsado: boolean;
  autorizadaEn: string | null;
  creadaEn: string;
};

export type Resultado = {
  puntaje: number;
  xpGanado: number;
  montos: Montos;
  retro: Retro[];
  enviadoEn: string;
};

export type Progreso = {
  xp: number;
  movimientos: Movimiento[];
  resultado: Resultado | null;
  avisoPracticaVisto: boolean;
  borrador: Entradas | null;
};

export type Datos = {
  version: 1;
  cuentas: Cuenta[];
  progresos: Record<string, Progreso>;
  sesion: string | null;
};

export const datosVacios = (): Datos => ({
  version: 1,
  cuentas: [],
  progresos: {},
  sesion: null,
});
export const progresoInicial = (): Progreso => ({
  xp: 0,
  movimientos: [],
  resultado: null,
  avisoPracticaVisto: false,
  borrador: null,
});

export type CodigoError =
  | "DATOS_INVALIDOS"
  | "CORREO_EN_USO"
  | "CREDENCIALES"
  | "AUTORIZACION_PENDIENTE"
  | "AUTORIZACION_RECHAZADA"
  | "TOKEN_INVALIDO"
  | "NO_AUTENTICADO"
  | "RETO_COMPLETADO"
  | "REPARTO_INCORRECTO"
  | "FALLA_SERVICIO";

export class ErrorDominio extends Error {
  constructor(
    public codigo: CodigoError,
    mensaje: string,
    public campos?: Record<string, string>,
  ) {
    super(mensaje);
    this.name = "ErrorDominio";
  }
}

export type Contexto = {
  ahora: Date;
  nuevoId: () => string;
  nuevoToken: () => string;
};

const reCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function edadEn(fechaNacimiento: string, hoy: Date): number {
  const [a, m, d] = fechaNacimiento.split("-").map(Number);
  let edad = hoy.getFullYear() - a;
  const aunNoCumple =
    hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d);
  if (aunNoCumple) edad -= 1;
  return edad;
}

export type EntradaRegistro = {
  nombre: string;
  correo: string;
  contrasenaHash: string;
  contrasenaLargo: number;
  fechaNacimiento: string;
  correoAcudiente: string;
  consentimiento: boolean;
};

export function registrar(
  datos: Datos,
  e: EntradaRegistro,
  ctx: Contexto,
): { datos: Datos; cuenta: Cuenta; requiereAcudiente: boolean } {
  const campos: Record<string, string> = {};
  const nombre = e.nombre.trim();
  const correo = e.correo.trim().toLowerCase();
  const acudiente = e.correoAcudiente.trim().toLowerCase();
  if (!nombre) campos.nombre = T.registro.errNombre;
  if (!reCorreo.test(correo)) campos.correo = T.registro.errCorreo;
  if (e.contrasenaLargo < 8) campos.contrasena = T.registro.errContrasena;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.fechaNacimiento))
    campos.fechaNacimiento = T.registro.errFecha;
  else if (edadEn(e.fechaNacimiento, ctx.ahora) < 0)
    campos.fechaNacimiento = T.registro.errFechaFutura;
  if (!e.consentimiento) campos.consentimiento = T.registro.errConsentimiento;

  const esMenor =
    !campos.fechaNacimiento && edadEn(e.fechaNacimiento, ctx.ahora) < 18;
  if (esMenor && !reCorreo.test(acudiente))
    campos.correoAcudiente = T.registro.errAcudiente;
  if (Object.keys(campos).length > 0)
    throw new ErrorDominio(
      "DATOS_INVALIDOS",
      "Revisa los campos marcados.",
      campos,
    );

  if (datos.cuentas.some((c) => c.correo === correo)) {
    throw new ErrorDominio("CORREO_EN_USO", T.registro.errCorreoEnUso, {
      correo: T.registro.errCorreoEnUso,
    });
  }

  const ahoraIso = ctx.ahora.toISOString();
  const cuenta: Cuenta = {
    id: ctx.nuevoId(),
    nombre,
    correo,
    contrasenaHash: e.contrasenaHash,
    fechaNacimiento: e.fechaNacimiento,
    correoAcudiente: esMenor ? acudiente : null,
    consentimiento: true,
    autorizacion: esMenor ? "pendiente" : "aprobada",
    token: esMenor ? ctx.nuevoToken() : null,
    tokenUsado: false,
    autorizadaEn: esMenor ? null : ahoraIso,
    creadaEn: ahoraIso,
  };
  return {
    datos: {
      ...datos,
      cuentas: [...datos.cuentas, cuenta],
      progresos: { ...datos.progresos, [cuenta.id]: progresoInicial() },
    },
    cuenta,
    requiereAcudiente: esMenor,
  };
}

export function iniciarSesion(
  datos: Datos,
  correo: string,
  contrasenaHash: string,
): { datos: Datos; cuenta: Cuenta } {
  const cuenta = datos.cuentas.find(
    (c) => c.correo === correo.trim().toLowerCase(),
  );
  if (!cuenta || cuenta.contrasenaHash !== contrasenaHash)
    throw new ErrorDominio("CREDENCIALES", T.ingresar.credenciales);
  if (cuenta.autorizacion !== "aprobada") {
    throw new ErrorDominio(
      cuenta.autorizacion === "pendiente"
        ? "AUTORIZACION_PENDIENTE"
        : "AUTORIZACION_RECHAZADA",
      T.ingresar.autorizacionPendiente,
    );
  }
  return { datos: { ...datos, sesion: cuenta.id }, cuenta };
}

export function cerrarSesion(datos: Datos): Datos {
  return { ...datos, sesion: null };
}

export function cuentaActiva(datos: Datos): Cuenta {
  const cuenta = datos.cuentas.find((c) => c.id === datos.sesion);
  if (!cuenta || cuenta.autorizacion !== "aprobada")
    throw new ErrorDominio("NO_AUTENTICADO", "Inicia sesión para continuar.");
  return cuenta;
}

export function buscarPorToken(datos: Datos, token: string): Cuenta {
  const cuenta = datos.cuentas.find(
    (c) => c.token !== null && c.token === token,
  );
  if (!cuenta || cuenta.tokenUsado)
    throw new ErrorDominio("TOKEN_INVALIDO", T.autorizacion.tokenInvalido);
  return cuenta;
}

export function decidirAutorizacion(
  datos: Datos,
  token: string,
  decision: "aprobar" | "rechazar",
  ahora: Date,
): { datos: Datos; cuenta: Cuenta } {
  const cuenta = buscarPorToken(datos, token);
  const nueva: Cuenta = {
    ...cuenta,
    autorizacion: decision === "aprobar" ? "aprobada" : "rechazada",
    tokenUsado: true,
    autorizadaEn: decision === "aprobar" ? ahora.toISOString() : null,
  };
  return {
    datos: {
      ...datos,
      cuentas: datos.cuentas.map((c) => (c.id === cuenta.id ? nueva : c)),
    },
    cuenta: nueva,
  };
}

export type Personaje = {
  nombre: string;
  salario: number;
  billetera: number;
  nivel: number;
  xp: number;
  xpEnNivel: number;
  retoCompletado: boolean;
  avisoPracticaVisto: boolean;
};

export function obtenerPersonaje(datos: Datos): Personaje {
  const cuenta = cuentaActiva(datos);
  const p = datos.progresos[cuenta.id] ?? progresoInicial();
  return {
    nombre: cuenta.nombre,
    salario: SALARIO_SIMULADO,
    billetera: billeteraDe(p.movimientos),
    nivel: nivelDe(p.xp),
    xp: p.xp,
    xpEnNivel: xpEnNivel(p.xp),
    retoCompletado: p.resultado !== null,
    avisoPracticaVisto: p.avisoPracticaVisto,
  };
}

export function marcarAvisoVisto(datos: Datos): Datos {
  const cuenta = cuentaActiva(datos);
  const p = datos.progresos[cuenta.id] ?? progresoInicial();
  return {
    ...datos,
    progresos: {
      ...datos.progresos,
      [cuenta.id]: { ...p, avisoPracticaVisto: true },
    },
  };
}

export function guardarBorrador(
  datos: Datos,
  entradas: Entradas | null,
): Datos {
  const cuenta = cuentaActiva(datos);
  const p = datos.progresos[cuenta.id] ?? progresoInicial();
  return {
    ...datos,
    progresos: {
      ...datos.progresos,
      [cuenta.id]: { ...p, borrador: entradas },
    },
  };
}

export type VistaResultado = {
  resultado: Resultado | null;
  movimientos: Movimiento[];
  salario: number;
};

export function obtenerResultado(datos: Datos): VistaResultado {
  const cuenta = cuentaActiva(datos);
  const p = datos.progresos[cuenta.id] ?? progresoInicial();
  return {
    resultado: p.resultado,
    movimientos: p.movimientos,
    salario: SALARIO_SIMULADO,
  };
}

export type CategoriaClave = Categoria;

export function enviarReparto(
  datos: Datos,
  entradas: Entradas,
  ahora: Date,
): { datos: Datos; resultado: Resultado } {
  const cuenta = cuentaActiva(datos);
  const p = datos.progresos[cuenta.id] ?? progresoInicial();
  if (p.resultado)
    throw new ErrorDominio("RETO_COMPLETADO", T.reto.yaCompletado);
  const v = validarReparto(entradas);
  if (!v.ok)
    throw new ErrorDominio(
      "REPARTO_INCORRECTO",
      v.mensaje,
      v.tipo === "campo"
        ? Object.fromEntries(v.camposInvalidos.map((c) => [c, v.mensaje]))
        : undefined,
    );
  const { puntaje, retro } = calcularPuntaje(v.montos);
  const xpGanado = xpDelReto(puntaje);
  const resultado: Resultado = {
    puntaje,
    xpGanado,
    montos: v.montos,
    retro,
    enviadoEn: ahora.toISOString(),
  };
  const nuevo: Progreso = {
    ...p,
    xp: p.xp + xpGanado,
    movimientos: crearMovimientos(v.montos, ahora),
    resultado,
    borrador: null,
  };
  return {
    datos: { ...datos, progresos: { ...datos.progresos, [cuenta.id]: nuevo } },
    resultado,
  };
}
