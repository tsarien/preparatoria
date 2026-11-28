import { Body, Controller, Get, HttpCode, Param, Post } from "@nestjs/common";
import { AutorizacionesService } from "./autorizaciones.service.js";
import { DecisionDto } from "./dto/decision.dto.js";

@Controller("autorizaciones")
export class AutorizacionesController {
  constructor(private readonly autorizaciones: AutorizacionesService) {}

  @Get(":token")
  consultar(@Param("token") token: string) {
    return this.autorizaciones.consultar(token);
  }

  @Post(":token/decision")
  @HttpCode(200)
  decidir(@Param("token") token: string, @Body() datos: DecisionDto) {
    return this.autorizaciones.decidir(token, datos.decision);
  }
}
