import { ForbiddenException, Injectable } from "@nestjs/common";
import { sesionNoValida } from "../auth/sesion.guard.js";
import { primerNombre } from "../comun/nombres.js";
import { HasuraService } from "../hasura/hasura.service.js";

const XP_POR_NIVEL = 500;

const CONSULTA_PERSONAJE = `
  query Personaje($usuarioId: Int!) {
    personajes(where: { usuario_id: { _eq: $usuarioId } }, limit: 1) {
      salario_simulado
      xp_total
      nivel
      aviso_practica_visto
      usuario { nombre activo autorizacion { estado } }
      reparto { estado }
      ingresos: movimientos_aggregate(where: { tipo: { _eq: "INGRESO" } }) { aggregate { sum { monto } } }
      gastos: movimientos_aggregate(where: { tipo: { _eq: "GASTO" } }) { aggregate { sum { monto } } }
    }
  }
`;

const MUTACION_AVISO_VISTO = `
  mutation AvisoVisto($usuarioId: Int!) {
    update_personajes(where: { usuario_id: { _eq: $usuarioId } }, _set: { aviso_practica_visto: true }) {
      affected_rows
    }
  }
`;

type Suma = { aggregate: { sum: { monto: number | null } } };

type FilaPersonaje = {
  salario_simulado: number;
  xp_total: number;
  nivel: number;
  aviso_practica_visto: boolean;
  usuario: { nombre: string; activo: boolean; autorizacion: { estado: string } | null };
  reparto: { estado: "ENVIADO" | "CALCULADO" } | null;
  ingresos: Suma;
  gastos: Suma;
};

@Injectable()
export class PersonajeService {
  constructor(private readonly hasura: HasuraService) {}

  async obtener(usuarioId: number) {
    const r = await this.hasura.consultar<{ personajes: FilaPersonaje[] }>(CONSULTA_PERSONAJE, { usuarioId });
    const p = r.personajes[0];
    if (!p || !p.usuario.activo) throw sesionNoValida();
    if (p.usuario.autorizacion && p.usuario.autorizacion.estado !== "APROBADA") {
      throw new ForbiddenException({
        codigo: "AUTORIZACION_NO_APROBADA",
        mensaje: "Tu acudiente aún debe autorizarte. Cuando lo haga podrás entrar.",
      });
    }

    const ingresos = p.ingresos.aggregate.sum.monto ?? 0;
    const gastos = p.gastos.aggregate.sum.monto ?? 0;
    return {
      nombre: primerNombre(p.usuario.nombre),
      salarioSimulado: p.salario_simulado,
      billetera: ingresos - gastos,
      nivel: p.nivel,
      xp: p.xp_total,
      xpEnNivel: p.xp_total % XP_POR_NIVEL,
      xpPorNivel: XP_POR_NIVEL,
      retoCompletado: p.reparto?.estado === "CALCULADO",
      avisoPracticaVisto: p.aviso_practica_visto,
    };
  }

  async marcarAvisoVisto(usuarioId: number) {
    const r = await this.hasura.consultar<{ update_personajes: { affected_rows: number } }>(MUTACION_AVISO_VISTO, {
      usuarioId,
    });
    if (r.update_personajes.affected_rows === 0) throw sesionNoValida();
  }
}
