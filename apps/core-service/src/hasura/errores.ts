export type TipoErrorHasura = "tiempo" | "conexion" | "http" | "graphql";

export class ErrorHasura extends Error {
  constructor(
    public readonly tipo: TipoErrorHasura,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = "ErrorHasura";
  }
}
