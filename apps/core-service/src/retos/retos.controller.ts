import { Body, Controller, Get, HttpCode, Post, UseGuards } from "@nestjs/common";
import { SesionGuard } from "../auth/sesion.guard.js";
import type { UsuarioSesion } from "../auth/sesion.js";
import { UsuarioActual } from "../auth/usuario-actual.decorator.js";
import { RepartoDto } from "./dto/reparto.dto.js";
import { RetosService } from "./retos.service.js";

@Controller("retos/distribuir-salario")
@UseGuards(SesionGuard)
export class RetosController {
  constructor(private readonly retos: RetosService) {}

  @Post("reparto")
  enviar(@UsuarioActual() usuario: UsuarioSesion, @Body() datos: RepartoDto) {
    return this.retos.enviar(usuario.id, datos);
  }

  @Post("reparto/calculo")
  @HttpCode(200)
  reintentar(@UsuarioActual() usuario: UsuarioSesion) {
    return this.retos.reintentar(usuario.id);
  }

  @Get("resultado")
  resultado(@UsuarioActual() usuario: UsuarioSesion) {
    return this.retos.resultado(usuario.id);
  }
}
