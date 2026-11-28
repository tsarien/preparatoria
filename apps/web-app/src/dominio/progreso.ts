import {
  XP_POR_NIVEL,
  SALARIO_SIMULADO,
  CATEGORIAS,
  NOMBRE_CATEGORIA,
  type Categoria,
} from "./dinero";
import type { Montos } from "./reparto";

export const XP_MINIMO_RETO = 10;

export const xpDelReto = (puntaje: number): number =>
  Math.max(puntaje, XP_MINIMO_RETO);

export const nivelDe = (xp: number): number =>
  Math.floor(xp / XP_POR_NIVEL) + 1;

export const xpEnNivel = (xp: number): number => xp % XP_POR_NIVEL;

export type Movimiento = {
  id: string;
  fecha: string;
  descripcion: string;
  monto: number;
  categoria?: Categoria;
};

export function crearMovimientos(
  montos: Montos,
  ahora: Date,
  salario = SALARIO_SIMULADO,
): Movimiento[] {
  const fecha = ahora.toISOString();
  const lista: Movimiento[] = [
    {
      id: "mov-ingreso",
      fecha,
      descripcion: "Ingreso de salario",
      monto: salario,
    },
  ];
  for (const c of CATEGORIAS) {
    if (montos[c] > 0)
      lista.push({
        id: `mov-${c}`,
        fecha,
        descripcion: NOMBRE_CATEGORIA[c],
        monto: -montos[c],
        categoria: c,
      });
  }
  return lista;
}

export const billeteraDe = (movimientos: Movimiento[]): number =>
  movimientos.reduce((s, m) => s + m.monto, 0);
