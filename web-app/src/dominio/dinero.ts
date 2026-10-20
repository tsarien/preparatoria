export const SALARIO_SIMULADO = 1_200_000;
export const XP_POR_NIVEL = 500;

export const CATEGORIAS = [
  "vivienda",
  "comida",
  "transporte",
  "ahorro",
  "ocio",
] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export const NOMBRE_CATEGORIA: Record<Categoria, string> = {
  vivienda: "Vivienda",
  comida: "Comida",
  transporte: "Transporte",
  ahorro: "Ahorro",
  ocio: "Ocio",
};

export function formatoPesos(valor: number): string {
  const signo = valor < 0 ? "-" : "";
  const digitos = String(Math.abs(Math.trunc(valor)));
  return `${signo}$${digitos.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function formatoPorcentaje(valor: number): string {
  return `${valor.toFixed(1).replace(".", ",")} %`;
}

export type LecturaMonto = { ok: true; valor: number } | { ok: false };

export function leerMonto(texto: string): LecturaMonto {
  const t = texto.trim();
  if (t === "") return { ok: false };
  if (/^\d{1,12}$/.test(t)) return { ok: true, valor: Number(t) };
  if (/^\d{1,3}(\.\d{3})+$/.test(t) && t.length <= 16)
    return { ok: true, valor: Number(t.replace(/\./g, "")) };
  return { ok: false };
}
