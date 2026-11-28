import { Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { ContenidoToken, PeticionConSesion } from "./sesion.js";

export const sesionNoValida = () =>
  new UnauthorizedException({ codigo: "SESION_NO_VALIDA", mensaje: "Tu sesión terminó. Inicia sesión de nuevo." });

@Injectable()
export class SesionGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const peticion = contexto.switchToHttp().getRequest<PeticionConSesion>();
    const encabezado = peticion.headers.authorization;
    const [tipo, token] = typeof encabezado === "string" ? encabezado.split(" ") : [];
    if (tipo !== "Bearer" || !token) throw sesionNoValida();

    try {
      const contenido = await this.jwt.verifyAsync<ContenidoToken>(token);
      peticion.usuario = { id: contenido.sub, rol: contenido.rol };
      return true;
    } catch {
      throw sesionNoValida();
    }
  }
}
