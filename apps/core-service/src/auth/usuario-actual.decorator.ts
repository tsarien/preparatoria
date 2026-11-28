import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import { sesionNoValida } from "./sesion.guard.js";
import type { PeticionConSesion, UsuarioSesion } from "./sesion.js";

export const UsuarioActual = createParamDecorator((_: unknown, contexto: ExecutionContext): UsuarioSesion => {
  const usuario = contexto.switchToHttp().getRequest<PeticionConSesion>().usuario;
  if (!usuario) throw sesionNoValida();
  return usuario;
});
