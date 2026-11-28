import { Body, Controller, HttpCode, Post, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegistroDto } from "./dto/registro.dto.js";
import { SesionGuard } from "./sesion.guard.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("registro")
  registrar(@Body() datos: RegistroDto) {
    return this.auth.registrar(datos);
  }

  @Post("login")
  @HttpCode(200)
  iniciarSesion(@Body() datos: LoginDto) {
    return this.auth.iniciarSesion(datos);
  }

  @Post("logout")
  @HttpCode(204)
  @UseGuards(SesionGuard)
  cerrarSesion() {}
}
