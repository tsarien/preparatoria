import { ForbiddenException } from "@nestjs/common";
import { sesionNoValida } from "../auth/sesion.guard.js";

export type UsuarioAcceso = { activo: boolean; autorizacion: { estado: string } | null };

export function exigirAcceso(usuario: UsuarioAcceso | undefined) {
  if (!usuario || !usuario.activo) throw sesionNoValida();
  if (usuario.autorizacion && usuario.autorizacion.estado !== "APROBADA") {
    throw new ForbiddenException({
      codigo: "AUTORIZACION_NO_APROBADA",
      mensaje: "Tu acudiente aún debe autorizarte. Cuando lo haga podrás entrar.",
    });
  }
}
