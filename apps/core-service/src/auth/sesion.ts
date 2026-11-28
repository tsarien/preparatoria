export const DURACION_SESION_SEGUNDOS = 2 * 60 * 60;

export type ContenidoToken = { sub: number; rol: "ESTUDIANTE" };

export type UsuarioSesion = { id: number; rol: "ESTUDIANTE" };

export type PeticionConSesion = {
  headers: Record<string, string | string[] | undefined>;
  usuario?: UsuarioSesion;
};
