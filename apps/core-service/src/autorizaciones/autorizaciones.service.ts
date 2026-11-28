import { Injectable, NotFoundException } from "@nestjs/common";
import { hashDelToken } from "../comun/tokens.js";
import { HasuraService } from "../hasura/hasura.service.js";
import type { Decision } from "./dto/decision.dto.js";

const CONSULTA_SOLICITUD = `
  query Solicitud($tokenHash: String!) {
    autorizaciones(where: { token_hash: { _eq: $tokenHash }, estado: { _eq: "PENDIENTE" } }, limit: 1) {
      usuario { nombre }
    }
  }
`;

const MUTACION_DECIDIR = `
  mutation Decidir($tokenHash: String!, $estado: String!, $decididaEn: timestamptz!) {
    update_autorizaciones(
      where: { token_hash: { _eq: $tokenHash }, estado: { _eq: "PENDIENTE" } }
      _set: { estado: $estado, decidida_en: $decididaEn }
    ) {
      affected_rows
      returning { usuario { nombre } }
    }
  }
`;

type FilaSolicitud = { usuario: { nombre: string } };

const enlaceNoValido = () =>
  new NotFoundException({ codigo: "ENLACE_NO_VALIDO", mensaje: "Este enlace no es válido o ya fue usado." });

const primerNombre = (nombre: string) => nombre.trim().split(/\s+/)[0];

@Injectable()
export class AutorizacionesService {
  constructor(private readonly hasura: HasuraService) {}

  async consultar(token: string) {
    const r = await this.hasura.consultar<{ autorizaciones: FilaSolicitud[] }>(CONSULTA_SOLICITUD, {
      tokenHash: hashDelToken(token),
    });
    const solicitud = r.autorizaciones[0];
    if (!solicitud) throw enlaceNoValido();
    return { nombreEstudiante: primerNombre(solicitud.usuario.nombre), estado: "PENDIENTE" as const };
  }

  async decidir(token: string, decision: Decision) {
    const estado = decision === "APROBAR" ? "APROBADA" : "RECHAZADA";
    const r = await this.hasura.consultar<{
      update_autorizaciones: { affected_rows: number; returning: FilaSolicitud[] };
    }>(MUTACION_DECIDIR, {
      tokenHash: hashDelToken(token),
      estado,
      decididaEn: new Date().toISOString(),
    });
    const resultado = r.update_autorizaciones;
    if (resultado.affected_rows === 0) throw enlaceNoValido();
    return { nombreEstudiante: primerNombre(resultado.returning[0].usuario.nombre), estado };
  }
}
