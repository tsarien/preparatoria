import { Body, Controller, Get, HttpCode, Patch, UseGuards } from "@nestjs/common";
import { SesionGuard } from "../auth/sesion.guard.js";
import type { UsuarioSesion } from "../auth/sesion.js";
import { UsuarioActual } from "../auth/usuario-actual.decorator.js";
import { ActualizarPersonajeDto } from "./dto/actualizar-personaje.dto.js";
import { PersonajeService } from "./personaje.service.js";

@Controller("personaje")
@UseGuards(SesionGuard)
export class PersonajeController {
  constructor(private readonly personaje: PersonajeService) {}

  @Get()
  obtener(@UsuarioActual() usuario: UsuarioSesion) {
    return this.personaje.obtener(usuario.id);
  }

  @Patch()
  @HttpCode(204)
  async actualizar(@UsuarioActual() usuario: UsuarioSesion, @Body() _datos: ActualizarPersonajeDto) {
    await this.personaje.marcarAvisoVisto(usuario.id);
  }
}
