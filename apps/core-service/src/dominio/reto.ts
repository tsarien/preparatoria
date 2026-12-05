export const CATEGORIAS = ["VIVIENDA", "COMIDA", "TRANSPORTE", "AHORRO", "OCIO"] as const;
export type Categoria = (typeof CATEGORIAS)[number];
export type Montos = Record<Categoria, number>;

export const NOMBRE_CATEGORIA: Record<Categoria | "SALARIO", string> = {
  SALARIO: "Ingreso de salario",
  VIVIENDA: "Vivienda",
  COMIDA: "Comida",
  TRANSPORTE: "Transporte",
  AHORRO: "Ahorro",
  OCIO: "Ocio",
};

export const XP_POR_NIVEL = 500;
export const XP_MINIMO_RETO = 10;

export const UMBRALES = {
  puntosBasico: 20,
  ahorroReferencia: 20,
  ahorroMinimo: 10,
  puntosAhorroReferencia: 60,
  puntosAhorroMinimo: 20,
  ocioMaximo: 15,
  puntosOcio: 20,
} as const;

export type Retro = { tipo: "BIEN" | "MEJORA"; mensaje: string };

export const porcentaje = (monto: number, salario: number) => (salario === 0 ? 0 : (monto * 100) / salario);

export const redondear1 = (valor: number) => Math.round(valor * 10) / 10;

export const formatoPesos = (valor: number) =>
  `${valor < 0 ? "-" : ""}$${String(Math.abs(Math.trunc(valor))).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;

const formatoPorcentaje = (valor: number) => `${valor.toFixed(1).replace(".", ",")} %`;

const BASICAS: Categoria[] = ["VIVIENDA", "COMIDA", "TRANSPORTE"];

function listaEspanol(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

export function totalDe(montos: Montos): number {
  return CATEGORIAS.reduce((suma, c) => suma + montos[c], 0);
}

export function mensajeTotal(total: number, salario: number): string {
  const diferencia = Math.abs(total - salario);
  const accion = total > salario ? "Quita" : "Agrega";
  return `Tu reparto suma ${formatoPesos(total)}. Debe sumar exactamente ${formatoPesos(salario)}. ${accion} ${formatoPesos(diferencia)} e inténtalo de nuevo.`;
}

export function calcularPuntaje(montos: Montos, salario: number): { puntaje: number; retro: Retro[] } {
  const retro: Retro[] = [];
  let puntaje = 0;

  const faltan = BASICAS.filter((c) => montos[c] <= 0);
  if (faltan.length === 0) {
    puntaje += UMBRALES.puntosBasico;
    retro.push({ tipo: "BIEN", mensaje: "Cubriste lo básico: vivienda, comida y transporte." });
  } else {
    const lista = listaEspanol(faltan.map((c) => NOMBRE_CATEGORIA[c].toLowerCase()));
    retro.push({ tipo: "MEJORA", mensaje: `Te faltó cubrir lo básico: ${lista}.` });
  }

  const pAhorro = porcentaje(montos.AHORRO, salario);
  if (montos.AHORRO === 0) {
    retro.push({ tipo: "MEJORA", mensaje: "Asignaste $0 a Ahorro. Intenta guardar una parte." });
  } else if (pAhorro > UMBRALES.ahorroReferencia) {
    puntaje += UMBRALES.puntosAhorroReferencia;
    retro.push({ tipo: "BIEN", mensaje: "Tu ahorro supera la referencia común del 20 %." });
  } else if (pAhorro >= UMBRALES.ahorroReferencia) {
    puntaje += UMBRALES.puntosAhorroReferencia;
    retro.push({ tipo: "BIEN", mensaje: "Tu ahorro alcanza la referencia común del 20 %." });
  } else {
    if (pAhorro >= UMBRALES.ahorroMinimo) puntaje += UMBRALES.puntosAhorroMinimo;
    retro.push({ tipo: "MEJORA", mensaje: `Tu ahorro es del ${formatoPorcentaje(pAhorro)}. Una referencia común es el 20 %.` });
  }

  const pOcio = porcentaje(montos.OCIO, salario);
  if (pOcio <= UMBRALES.ocioMaximo) {
    puntaje += UMBRALES.puntosOcio;
    retro.push({ tipo: "BIEN", mensaje: `Tu dinero para Ocio (${formatoPorcentaje(pOcio)}) está dentro de lo recomendado.` });
  } else {
    retro.push({ tipo: "MEJORA", mensaje: `Tu dinero para Ocio (${formatoPorcentaje(pOcio)}) está por encima de lo recomendado.` });
  }

  return { puntaje, retro };
}

export const xpDelReto = (puntaje: number) => Math.max(puntaje, XP_MINIMO_RETO);

export type NuevoMovimiento = {
  categoria: Categoria | "SALARIO";
  tipo: "INGRESO" | "GASTO";
  descripcion: string;
  monto: number;
};

export function crearMovimientos(montos: Montos, salario: number): NuevoMovimiento[] {
  const lista: NuevoMovimiento[] = [
    { categoria: "SALARIO", tipo: "INGRESO", descripcion: NOMBRE_CATEGORIA.SALARIO, monto: salario },
  ];
  for (const c of CATEGORIAS) {
    if (montos[c] > 0) lista.push({ categoria: c, tipo: "GASTO", descripcion: NOMBRE_CATEGORIA[c], monto: montos[c] });
  }
  return lista;
}
