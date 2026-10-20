import { T } from "../textos";
import {
  NOMBRE_CATEGORIA,
  SALARIO_SIMULADO,
  formatoPorcentaje,
  type Categoria,
} from "./dinero";
import { porcentaje, type Montos } from "./reparto";

export const UMBRALES = {
  puntosBasico: 20,
  ahorroReferencia: 20,
  ahorroMinimo: 10,
  puntosAhorroReferencia: 60,
  puntosAhorroMinimo: 20,
  ocioMaximo: 15,
  puntosOcio: 20,
} as const;

export type Retro = { tipo: "bien" | "mejora"; texto: string };
export type ResultadoPuntaje = { puntaje: number; retro: Retro[] };

const BASICAS: Categoria[] = ["vivienda", "comida", "transporte"];

function listaEspanol(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

export function calcularPuntaje(
  montos: Montos,
  salario = SALARIO_SIMULADO,
): ResultadoPuntaje {
  const retro: Retro[] = [];
  let puntaje = 0;

  const faltan = BASICAS.filter((c) => montos[c] <= 0);
  if (faltan.length === 0) {
    puntaje += UMBRALES.puntosBasico;
    retro.push({ tipo: "bien", texto: T.retro.basicoOk });
  } else {
    retro.push({
      tipo: "mejora",
      texto: T.retro.basicoFalta(
        listaEspanol(faltan.map((c) => NOMBRE_CATEGORIA[c].toLowerCase())),
      ),
    });
  }

  const pAhorro = porcentaje(montos.ahorro, salario);
  if (montos.ahorro === 0) {
    retro.push({ tipo: "mejora", texto: T.retro.ahorroCero });
  } else if (pAhorro > UMBRALES.ahorroReferencia) {
    puntaje += UMBRALES.puntosAhorroReferencia;
    retro.push({ tipo: "bien", texto: T.retro.ahorroAlto });
  } else if (pAhorro >= UMBRALES.ahorroReferencia) {
    puntaje += UMBRALES.puntosAhorroReferencia;
    retro.push({ tipo: "bien", texto: T.retro.ahorroExacto });
  } else {
    if (pAhorro >= UMBRALES.ahorroMinimo)
      puntaje += UMBRALES.puntosAhorroMinimo;
    retro.push({
      tipo: "mejora",
      texto: T.retro.ahorroBajo(formatoPorcentaje(pAhorro)),
    });
  }

  const pOcio = porcentaje(montos.ocio, salario);
  if (pOcio <= UMBRALES.ocioMaximo) {
    puntaje += UMBRALES.puntosOcio;
    retro.push({
      tipo: "bien",
      texto: T.retro.ocioOk(formatoPorcentaje(pOcio)),
    });
  } else {
    retro.push({
      tipo: "mejora",
      texto: T.retro.ocioAlto(formatoPorcentaje(pOcio)),
    });
  }

  return { puntaje, retro };
}
