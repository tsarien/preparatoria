import { XP_POR_NIVEL, type Categoria } from "./dinero";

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

export const billeteraDe = (movimientos: Movimiento[]): number =>
  movimientos.reduce((s, m) => s + m.monto, 0);
