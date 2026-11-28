export type CodigoApi =
  | "DATOS_INVALIDOS"
  | "CORREO_EN_USO"
  | "CREDENCIALES"
  | "AUTORIZACION_PENDIENTE"
  | "AUTORIZACION_RECHAZADA"
  | "TOKEN_INVALIDO"
  | "NO_AUTENTICADO"
  | "RETO_COMPLETADO"
  | "REPARTO_INCORRECTO"
  | "FALLA_SERVICIO";

export class ErrorApi extends Error {
  constructor(
    public codigo: CodigoApi,
    mensaje: string,
    public campos?: Record<string, string>,
  ) {
    super(mensaje);
    this.name = "ErrorApi";
  }
}
