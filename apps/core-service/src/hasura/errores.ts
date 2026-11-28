export type TipoErrorHasura = "tiempo" | "conexion" | "http" | "graphql";

export type ErrorGraphQL = { message: string; extensions?: { code?: string } };

export class ErrorHasura extends Error {
  constructor(
    public readonly tipo: TipoErrorHasura,
    mensaje: string,
    public readonly errores: ErrorGraphQL[] = [],
  ) {
    super(mensaje);
    this.name = "ErrorHasura";
  }

  violaRestriccion(nombre: string): boolean {
    return this.errores.some(
      (e) => e.extensions?.code === "constraint-violation" && e.message.includes(nombre),
    );
  }
}
