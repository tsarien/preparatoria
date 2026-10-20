import type { Categoria } from "../dominio/dinero";

export const C = {
  morado: "#6C4DFF",
  naranja: "#FFB020",
  tinta: "#1F2430",
  grisClaro: "#E9EAF2",
  blanco: "#FFFFFF",
  turquesa: "#22C7D6",
  exito: "#2BB673",
  error: "#E5484D",
  panel: "#1A173E",
  panelSuave: "#221E4F",
  borde: "#6C4DFF",
  textoTenue: "#C9C6E8",
  enlace: "#A996FF",
} as const;

export const COLOR_CATEGORIA: Record<Categoria, string> = {
  vivienda: "#6C4DFF",
  comida: "#FFB020",
  transporte: "#22C7D6",
  ahorro: "#A996FF",
  ocio: "#FFD27A",
};

export const TEXTO_SOBRE_CATEGORIA: Record<Categoria, string> = {
  vivienda: "#FFFFFF",
  comida: "#1F2430",
  transporte: "#1F2430",
  ahorro: "#1F2430",
  ocio: "#1F2430",
};

export const SPRITE_CATEGORIA: Record<Categoria, string> = {
  vivienda: "/img/sprites/casa.png",
  comida: "/img/sprites/comida.png",
  transporte: "/img/sprites/bus.png",
  ahorro: "/img/sprites/alcancia.png",
  ocio: "/img/sprites/control.png",
};

export const PIXEL_CORTE = 4;
