import type { Categoria } from "./dinero";
import type { Montos } from "./reparto";

export type Retro = { tipo: "bien" | "mejora"; texto: string };

export type Resultado = {
  puntaje: number;
  xpGanado: number;
  montos: Montos;
  retro: Retro[];
  enviadoEn: string;
};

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

export type Movimiento = {
  id: string;
  fecha: string;
  descripcion: string;
  monto: number;
  categoria?: Categoria;
};

export type VistaResultado = {
  resultado: Resultado | null;
  movimientos: Movimiento[];
  salario: number;
};
