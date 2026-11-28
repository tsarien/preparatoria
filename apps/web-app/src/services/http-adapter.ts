import type { ApiClient } from "./api-client";

const sinImplementar = (): never => {
  throw new Error(
    "El adaptador http aún no está implementado. Usa VITE_API_MODE=mock.",
  );
};

export const adaptadorHttp: ApiClient = {
  registrar: sinImplementar,
  iniciarSesion: sinImplementar,
  cerrarSesion: sinImplementar,
  haySesion: sinImplementar,
  consultarAutorizacion: sinImplementar,
  decidirAutorizacion: sinImplementar,
  obtenerPersonaje: sinImplementar,
  marcarAvisoPracticaVisto: sinImplementar,
  obtenerBorrador: sinImplementar,
  enviarReparto: sinImplementar,
  obtenerResultado: sinImplementar,
};
