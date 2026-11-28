import type { Entradas } from "../dominio/reparto";
import type { Personaje, Resultado, VistaResultado } from "../dominio/cuentas";
import { adaptadorHttp } from "./http-adapter";
import { adaptadorMock } from "./mock-adapter";

export type { Personaje, Resultado, VistaResultado };
export { ErrorApi } from "./errores";
export type { CodigoApi } from "./errores";

export type DatosRegistro = {
  nombre: string;
  correo: string;
  contrasena: string;
  fechaNacimiento: string;
  correoAcudiente: string;
  consentimiento: boolean;
};

export type RespuestaRegistro = {
  estado: "pendiente" | "aprobada";
  requiereAcudiente: boolean;
  enlaceAcudiente?: string;
};
export type SolicitudAutorizacion = { nombreEstudiante: string };
export type DecisionAutorizacion = {
  nombreEstudiante: string;
  decision: "aprobar" | "rechazar";
};

export interface ApiClient {
  registrar(datos: DatosRegistro): Promise<RespuestaRegistro>;
  iniciarSesion(
    correo: string,
    contrasena: string,
  ): Promise<{ nombre: string }>;
  cerrarSesion(): Promise<void>;
  haySesion(): Promise<boolean>;
  consultarAutorizacion(token: string): Promise<SolicitudAutorizacion>;
  decidirAutorizacion(
    token: string,
    decision: "aprobar" | "rechazar",
  ): Promise<DecisionAutorizacion>;
  obtenerPersonaje(): Promise<Personaje>;
  marcarAvisoPracticaVisto(): Promise<void>;
  obtenerBorrador(): Promise<Entradas | null>;
  enviarReparto(
    entradas: Entradas,
  ): Promise<{ resultado: Resultado; personaje: Personaje }>;
  obtenerResultado(): Promise<VistaResultado>;
}

export const api: ApiClient =
  import.meta.env.VITE_API_MODE === "http" ? adaptadorHttp : adaptadorMock;
