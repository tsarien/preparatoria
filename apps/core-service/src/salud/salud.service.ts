import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { HasuraService } from "../hasura/hasura.service.js";

const CONSULTA_SALUD = `
  query Salud {
    usuarios_aggregate {
      aggregate { count }
    }
  }
`;

@Injectable()
export class SaludService {
  constructor(private readonly hasura: HasuraService) {}

  async estado() {
    const inicio = Date.now();
    try {
      await this.hasura.consultar(CONSULTA_SALUD);
    } catch {
      throw new ServiceUnavailableException({
        estado: "degradado",
        servicio: "core-service",
        baseDeDatos: "no disponible",
        fecha: new Date().toISOString(),
      });
    }
    return {
      estado: "ok",
      servicio: "core-service",
      baseDeDatos: "ok",
      latenciaMs: Date.now() - inicio,
      fecha: new Date().toISOString(),
    };
  }
}
