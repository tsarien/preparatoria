import { BadRequestException } from "@nestjs/common";

export type DetalleCampo = { campo: string; mensaje: string };

export const MENSAJE_REVISA_CAMPOS = "Revisa los campos marcados e inténtalo de nuevo.";

export function datosInvalidos(detalles: DetalleCampo[]): BadRequestException {
  return new BadRequestException({
    codigo: "DATOS_INVALIDOS",
    mensaje: MENSAJE_REVISA_CAMPOS,
    detalles,
  });
}
