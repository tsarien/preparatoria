import { datosVacios, type Datos } from "../dominio/cuentas";

const PREFIJO = "preparatoria.proto.v1";
export const CLAVE_DATOS = `${PREFIJO}.datos`;

export function leerJson<T>(clave: string, porDefecto: T): T {
  try {
    const crudo = localStorage.getItem(clave);
    return crudo ? (JSON.parse(crudo) as T) : porDefecto;
  } catch {
    return porDefecto;
  }
}

export function guardarJson(clave: string, valor: unknown): void {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* el navegador no permite guardar */
  }
}

export const leerDatos = (): Datos => {
  const d = leerJson<Datos>(CLAVE_DATOS, datosVacios());
  return d && d.version === 1 ? d : datosVacios();
};
export const guardarDatos = (d: Datos): void => guardarJson(CLAVE_DATOS, d);
