import { describe, expect, it } from "vitest";
import { formatoPesos, formatoPorcentaje, leerMonto } from "./dinero";
import { entradasVacias, validarReparto, type Entradas } from "./reparto";
import { edadEn } from "./edad";

const EJEMPLO: Entradas = {
  vivienda: "450000",
  comida: "300000",
  transporte: "120000",
  ahorro: "200000",
  ocio: "130000",
};
const AHORA = new Date("2026-10-18T15:00:00Z");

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

describe("edad", () => {
  it("calcula la edad por fecha", () => {
    expect(edadEn("2008-10-18", AHORA)).toBe(18);
    expect(edadEn("2008-10-19", AHORA)).toBe(17);
  });
});
