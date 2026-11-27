import { describe, expect, it } from "vitest";
import { formatoPesos, formatoPorcentaje, leerMonto } from "./dinero";
import { entradasVacias, validarReparto, type Entradas } from "./reparto";
import { calcularPuntaje } from "./puntaje";
import {
  crearMovimientos,
  billeteraDe,
  nivelDe,
  xpDelReto,
  xpEnNivel,
} from "./progreso";
import {
  datosVacios,
  registrar,
  iniciarSesion,
  decidirAutorizacion,
  enviarReparto,
  obtenerPersonaje,
  obtenerResultado,
  edadEn,
  ErrorDominio,
  type Datos,
  type Contexto,
  type EntradaRegistro,
} from "./cuentas";

const EJEMPLO: Entradas = {
  vivienda: "450000",
  comida: "300000",
  transporte: "120000",
  ahorro: "200000",
  ocio: "130000",
};
const AHORA = new Date("2026-10-18T15:00:00Z");
let n = 0;
const ctx = (): Contexto => ({
  ahora: AHORA,
  nuevoId: () => `id-${++n}`,
  nuevoToken: () => `tok-${n}`,
});

const base = (o: Partial<EntradaRegistro> = {}): EntradaRegistro => ({
  nombre: "Daniel",
  correo: "daniel@ejemplo.test",
  contrasenaHash: "h1",
  contrasenaLargo: 10,
  fechaNacimiento: "2011-03-12",
  correoAcudiente: "mama@ejemplo.test",
  consentimiento: true,
  ...o,
});

function estudianteAprobado(
  d: Datos = datosVacios(),
  correo = "daniel@ejemplo.test",
): Datos {
  const r = registrar(
    d,
    base({ correo, fechaNacimiento: "2008-01-20", correoAcudiente: "" }),
    ctx(),
  );
  return iniciarSesion(r.datos, correo, "h1").datos;
}
const falla = (fn: () => unknown): ErrorDominio => {
  try {
    fn();
  } catch (e) {
    return e as ErrorDominio;
  }
  throw new Error("no falló");
};

describe("formato y lectura de montos", () => {
  it("formatea pesos con punto de miles", () => {
    expect(formatoPesos(1200000)).toBe("$1.200.000");
    expect(formatoPesos(0)).toBe("$0");
    expect(formatoPesos(-450000)).toBe("-$450.000");
  });
  it("formatea porcentajes con coma", () => {
    expect(formatoPorcentaje(37.5)).toBe("37,5 %");
    expect(formatoPorcentaje(25)).toBe("25,0 %");
  });
  it.each([
    "",
    "  ",
    "-5",
    "12.5",
    "0,5",
    "1e3",
    "abc",
    "450.00",
    "1.2",
    "9999999999999",
  ])("rechaza %j", (t) => {
    expect(leerMonto(t).ok).toBe(false);
  });
  it.each([
    ["0", 0],
    ["450000", 450000],
    [" 300000 ", 300000],
    ["450.000", 450000],
  ])("acepta %j", (t, v) => {
    expect(leerMonto(t)).toEqual({ ok: true, valor: v });
  });
});

describe("reparto", () => {
  it("acepta el reparto de ejemplo", () => {
    const v = validarReparto(EJEMPLO);
    expect(v.ok).toBe(true);
    if (v.ok) expect(v.total).toBe(1200000);
  });
  it("rechaza un total de 1.300.000 y dice cuánto quitar", () => {
    const v = validarReparto({ ...EJEMPLO, vivienda: "550000" });
    expect(v).toMatchObject({
      ok: false,
      tipo: "total",
      total: 1300000,
      diferencia: 100000,
    });
    expect(v.ok === false && v.mensaje).toBe(
      "Tu reparto suma $1.300.000. Debe sumar exactamente $1.200.000. Quita $100.000 e inténtalo de nuevo.",
    );
  });
  it("dice cuánto agregar si falta dinero", () => {
    const v = validarReparto({ ...EJEMPLO, vivienda: "400000" });
    expect(v.ok === false && v.mensaje).toContain("Agrega $50.000");
  });
  it.each([
    ["vacío", ""],
    ["negativo", "-1"],
    ["decimal", "450000.5"],
  ])("rechaza un campo %s", (_n, valor) => {
    const v = validarReparto({ ...EJEMPLO, vivienda: valor });
    expect(v).toMatchObject({
      ok: false,
      tipo: "campo",
      camposInvalidos: ["vivienda"],
    });
  });
  it("todo vacío marca los cinco campos", () => {
    const v = validarReparto(entradasVacias());
    expect(
      v.ok === false && v.tipo === "campo" && v.camposInvalidos,
    ).toHaveLength(5);
  });
});

describe("puntaje (reglas provisionales)", () => {
  it("el ejemplo da exactamente 60 y los tres mensajes", () => {
    const v = validarReparto(EJEMPLO);
    if (!v.ok) throw new Error();
    const r = calcularPuntaje(v.montos);
    expect(r.puntaje).toBe(60);
    expect(r.retro.map((x) => x.texto)).toEqual([
      "Cubriste lo básico: vivienda, comida y transporte.",
      "Tu ahorro es del 16,7 %. Una referencia común es el 20 %.",
      "Tu dinero para Ocio (10,8 %) está dentro de lo recomendado.",
    ]);
    expect(r.retro.map((x) => x.tipo)).toEqual(["bien", "mejora", "bien"]);
  });
  it("es determinista", () => {
    const m = {
      vivienda: 450000,
      comida: 300000,
      transporte: 120000,
      ahorro: 200000,
      ocio: 130000,
    };
    expect(calcularPuntaje(m)).toEqual(calcularPuntaje(m));
  });
  it("ahorro alto y ocio bajo suman el máximo", () => {
    const r = calcularPuntaje({
      vivienda: 400000,
      comida: 250000,
      transporte: 100000,
      ahorro: 400000,
      ocio: 50000,
    });
    expect(r.puntaje).toBe(100);
  });
  it("sin básico, sin ahorro y mucho ocio da 0 y mensajes de mejora", () => {
    const r = calcularPuntaje({
      vivienda: 0,
      comida: 0,
      transporte: 200000,
      ahorro: 0,
      ocio: 1000000,
    });
    expect(r.puntaje).toBe(0);
    expect(r.retro[0].texto).toBe(
      "Te faltó cubrir lo básico: vivienda y comida.",
    );
    expect(r.retro[1].texto).toBe(
      "Asignaste $0 a Ahorro. Intenta guardar una parte.",
    );
    expect(r.retro[2].texto).toBe(
      "Tu dinero para Ocio (83,3 %) está por encima de lo recomendado.",
    );
  });
  it("ahorro exacto de 20 % alcanza la referencia", () => {
    const r = calcularPuntaje({
      vivienda: 450000,
      comida: 300000,
      transporte: 120000,
      ahorro: 240000,
      ocio: 90000,
    });
    expect(r.retro[1].texto).toBe(
      "Tu ahorro alcanza la referencia común del 20 %.",
    );
    expect(r.puntaje).toBe(100);
  });
});

describe("XP, nivel y movimientos", () => {
  it("XP = max(puntaje, 10)", () => {
    expect(xpDelReto(60)).toBe(60);
    expect(xpDelReto(0)).toBe(10);
    expect(xpDelReto(5)).toBe(10);
  });
  it("sube de nivel cada 500 XP", () => {
    expect([0, 499, 500, 999, 1000].map(nivelDe)).toEqual([1, 1, 2, 2, 3]);
    expect(xpEnNivel(560)).toBe(60);
  });
  it("movimientos: ingreso y un gasto por categoría con monto > 0; billetera en $0", () => {
    const m = crearMovimientos(
      {
        vivienda: 450000,
        comida: 300000,
        transporte: 120000,
        ahorro: 200000,
        ocio: 130000,
      },
      AHORA,
    );
    expect(m).toHaveLength(6);
    expect(m[0].monto).toBe(1200000);
    expect(billeteraDe(m)).toBe(0);
    const sinOcio = crearMovimientos(
      {
        vivienda: 450000,
        comida: 300000,
        transporte: 120000,
        ahorro: 330000,
        ocio: 0,
      },
      AHORA,
    );
    expect(sinOcio).toHaveLength(5);
    expect(sinOcio.some((x) => x.descripcion === "Ocio")).toBe(false);
  });
});

describe("registro y autorización", () => {
  it("un menor queda pendiente con token y sin acceso", () => {
    const r = registrar(datosVacios(), base(), ctx());
    expect(r.requiereAcudiente).toBe(true);
    expect(r.cuenta.autorizacion).toBe("pendiente");
    expect(r.cuenta.token).toBeTruthy();
    expect(
      falla(() => iniciarSesion(r.datos, "daniel@ejemplo.test", "h1")).codigo,
    ).toBe("AUTORIZACION_PENDIENTE");
  });
  it("un menor sin correo del acudiente no se registra y se indica el campo", () => {
    const e = falla(() =>
      registrar(datosVacios(), base({ correoAcudiente: "" }), ctx()),
    );
    expect(e.codigo).toBe("DATOS_INVALIDOS");
    expect(e.campos).toHaveProperty("correoAcudiente");
  });
  it("un mayor de edad no necesita acudiente y entra", () => {
    const d = estudianteAprobado();
    expect(obtenerPersonaje(d).nombre).toBe("Daniel");
  });
  it("sin consentimiento no se crea la cuenta", () => {
    const e = falla(() =>
      registrar(datosVacios(), base({ consentimiento: false }), ctx()),
    );
    expect(e.campos).toHaveProperty("consentimiento");
  });
  it("calcula la edad por fecha", () => {
    expect(edadEn("2008-10-18", AHORA)).toBe(18);
    expect(edadEn("2008-10-19", AHORA)).toBe(17);
  });
  it("el acudiente aprueba con su enlace y el menor entra; el enlace sirve una vez", () => {
    const r = registrar(datosVacios(), base(), ctx());
    const token = r.cuenta.token!;
    const a = decidirAutorizacion(r.datos, token, "aprobar", AHORA);
    expect(a.cuenta.autorizacion).toBe("aprobada");
    expect(a.cuenta.autorizadaEn).toBe(AHORA.toISOString());
    expect(iniciarSesion(a.datos, "daniel@ejemplo.test", "h1").cuenta.id).toBe(
      r.cuenta.id,
    );
    expect(
      falla(() => decidirAutorizacion(a.datos, token, "rechazar", AHORA))
        .codigo,
    ).toBe("TOKEN_INVALIDO");
  });
  it("si el acudiente rechaza, el menor sigue sin acceso", () => {
    const r = registrar(datosVacios(), base(), ctx());
    const a = decidirAutorizacion(r.datos, r.cuenta.token!, "rechazar", AHORA);
    expect(
      falla(() => iniciarSesion(a.datos, "daniel@ejemplo.test", "h1")).codigo,
    ).toBe("AUTORIZACION_RECHAZADA");
  });
  it("un token inventado no sirve", () => {
    expect(
      falla(() => decidirAutorizacion(datosVacios(), "nada", "aprobar", AHORA))
        .codigo,
    ).toBe("TOKEN_INVALIDO");
  });
  it("contraseña o correo incorrectos dan el mismo mensaje genérico", () => {
    const r = registrar(
      datosVacios(),
      base({ fechaNacimiento: "2008-01-20", correoAcudiente: "" }),
      ctx(),
    );
    const a = falla(() =>
      iniciarSesion(r.datos, "daniel@ejemplo.test", "otra"),
    );
    const b = falla(() => iniciarSesion(r.datos, "nadie@ejemplo.test", "h1"));
    expect(a.codigo).toBe("CREDENCIALES");
    expect(a.message).toBe(b.message);
    expect(a.message).toBe(
      "Correo o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.",
    );
  });
  it("no deja registrar dos veces el mismo correo", () => {
    const d = estudianteAprobado();
    expect(
      falla(() =>
        registrar(
          d,
          base({ fechaNacimiento: "2008-01-20", correoAcudiente: "" }),
          ctx(),
        ),
      ).codigo,
    ).toBe("CORREO_EN_USO");
  });
});

describe("reto", () => {
  it("estado inicial: salario $1.200.000, billetera $0, nivel 1, 0 XP", () => {
    const p = obtenerPersonaje(estudianteAprobado());
    expect(p).toMatchObject({
      salario: 1200000,
      billetera: 0,
      nivel: 1,
      xp: 0,
      retoCompletado: false,
    });
  });
  it("el ejemplo da 60 puntos, +60 XP y seis movimientos", () => {
    const { datos, resultado } = enviarReparto(
      estudianteAprobado(),
      EJEMPLO,
      AHORA,
    );
    expect(resultado.puntaje).toBe(60);
    expect(resultado.xpGanado).toBe(60);
    const p = obtenerPersonaje(datos);
    expect(p).toMatchObject({
      xp: 60,
      xpEnNivel: 60,
      nivel: 1,
      billetera: 0,
      retoCompletado: true,
    });
    expect(obtenerResultado(datos).movimientos).toHaveLength(6);
  });
  it.each([
    ["total 1.300.000", { vivienda: "550000" }],
    ["vacío", { ocio: "" }],
    ["negativo", { comida: "-300000" }],
    ["decimal", { ahorro: "200000.5" }],
  ])("un reparto inválido (%s) no cambia XP ni movimientos", (_n, cambio) => {
    const d = estudianteAprobado();
    const e = falla(() => enviarReparto(d, { ...EJEMPLO, ...cambio }, AHORA));
    expect(e.codigo).toBe("REPARTO_INCORRECTO");
    const p = obtenerPersonaje(d);
    expect(p.xp).toBe(0);
    expect(obtenerResultado(d).movimientos).toHaveLength(0);
  });
  it("reenviar el reto no vuelve a sumar XP", () => {
    const { datos } = enviarReparto(estudianteAprobado(), EJEMPLO, AHORA);
    const e = falla(() => enviarReparto(datos, EJEMPLO, AHORA));
    expect(e.codigo).toBe("RETO_COMPLETADO");
    expect(e.message).toBe(
      "Este reto ya lo completaste. Puedes volver a verlo, pero tu XP no cambia.",
    );
    expect(obtenerPersonaje(datos).xp).toBe(60);
  });
  it("sin sesión no se puede enviar ni ver nada", () => {
    expect(
      falla(() => enviarReparto(datosVacios(), EJEMPLO, AHORA)).codigo,
    ).toBe("NO_AUTENTICADO");
    expect(falla(() => obtenerPersonaje(datosVacios())).codigo).toBe(
      "NO_AUTENTICADO",
    );
  });
  it("un menor pendiente no entra al reto aunque conozca la dirección", () => {
    const r = registrar(datosVacios(), base(), ctx());
    const forzado: Datos = { ...r.datos, sesion: r.cuenta.id };
    expect(falla(() => enviarReparto(forzado, EJEMPLO, AHORA)).codigo).toBe(
      "NO_AUTENTICADO",
    );
  });
  it("los datos son privados por cuenta", () => {
    let d = estudianteAprobado(datosVacios(), "a@ejemplo.test");
    d = enviarReparto(d, EJEMPLO, AHORA).datos;
    d = estudianteAprobado(d, "b@ejemplo.test");
    const b = obtenerPersonaje(d);
    expect(b.xp).toBe(0);
    expect(b.retoCompletado).toBe(false);
    expect(obtenerResultado(d).resultado).toBeNull();
  });
});
