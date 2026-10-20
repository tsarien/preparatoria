import { T } from "../textos";
import {
  CATEGORIAS,
  SALARIO_SIMULADO,
  leerMonto,
  type Categoria,
} from "./dinero";

export type Entradas = Record<Categoria, string>;
export type Montos = Record<Categoria, number>;

export type ValidacionReparto =
  | { ok: true; montos: Montos; total: number }
  | { ok: false; tipo: "campo"; camposInvalidos: Categoria[]; mensaje: string }
  | {
      ok: false;
      tipo: "total";
      total: number;
      diferencia: number;
      mensaje: string;
    };

export const entradasVacias = (): Entradas => ({
  vivienda: "",
  comida: "",
  transporte: "",
  ahorro: "",
  ocio: "",
});

export function validarReparto(
  entradas: Entradas,
  salario = SALARIO_SIMULADO,
): ValidacionReparto {
  const montos = {} as Montos;
  const invalidos: Categoria[] = [];
  for (const c of CATEGORIAS) {
    const lectura = leerMonto(entradas[c] ?? "");
    if (lectura.ok) montos[c] = lectura.valor;
    else invalidos.push(c);
  }
  if (invalidos.length > 0) {
    return {
      ok: false,
      tipo: "campo",
      camposInvalidos: invalidos,
      mensaje: T.reto.errorCampo,
    };
  }
  const total = CATEGORIAS.reduce((suma, c) => suma + montos[c], 0);
  if (total !== salario) {
    const diferencia = Math.abs(total - salario);
    return {
      ok: false,
      tipo: "total",
      total,
      diferencia,
      mensaje: T.reto.total(total, salario, diferencia),
    };
  }
  return { ok: true, montos, total };
}

export function sumaParcial(entradas: Entradas): {
  total: number;
  porCategoria: Partial<Montos>;
} {
  const porCategoria: Partial<Montos> = {};
  let total = 0;
  for (const c of CATEGORIAS) {
    const l = leerMonto(entradas[c] ?? "");
    if (l.ok) {
      porCategoria[c] = l.valor;
      total += l.valor;
    }
  }
  return { total, porCategoria };
}

export function porcentaje(monto: number, salario = SALARIO_SIMULADO): number {
  return salario === 0 ? 0 : (monto * 100) / salario;
}
