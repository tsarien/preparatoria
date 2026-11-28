import { Controller, Get } from "@nestjs/common";
import { SaludService } from "./salud.service.js";

@Controller("health")
export class SaludController {
  constructor(private readonly salud: SaludService) {}

  @Get()
  consultar() {
    return this.salud.estado();
  }
}
