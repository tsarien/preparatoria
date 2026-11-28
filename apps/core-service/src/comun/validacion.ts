import { ValidationPipe, type ValidationError } from "@nestjs/common";
import { datosInvalidos, type DetalleCampo } from "./errores-api.js";

function aplanar(errores: ValidationError[], prefijo = ""): DetalleCampo[] {
  return errores.flatMap((e) => {
    const campo = prefijo ? `${prefijo}.${e.property}` : e.property;
    const propios = e.constraints
      ? [{ campo, mensaje: e.constraints.whitelistValidation ? "Este campo no está permitido." : Object.values(e.constraints)[0] }]
      : [];
    return [...propios, ...aplanar(e.children ?? [], campo)];
  });
}

export const validacionGlobal = new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  exceptionFactory: (errores) => datosInvalidos(aplanar(errores)),
});
