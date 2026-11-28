import { Injectable } from "@nestjs/common";

@Injectable()
export class SaludService {
  estado() {
    return {
      estado: "ok",
      servicio: "core-service",
      fecha: new Date().toISOString(),
    };
  }
}
